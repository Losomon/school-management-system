import { count, eq } from 'drizzle-orm';
import { PERMISSIONS, type RoleSummary, type Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { permissions, rolePermissions, roles, userRoles } from '../../db/schema';
import { AppError, notFound } from '../../utils/errors';

export interface Grant {
  permission: string;
  scope: Scope;
}

const PROTECTED_ROLE = 'SUPER_ADMIN';

/** API shape (snake_case) for a role row */
export const toRole = (r: {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
}) => ({
  id: r.id,
  name: r.name,
  description: r.description,
  is_system: r.isSystem,
});

export async function list(): Promise<RoleSummary[]> {
  const rows = await db.select().from(roles).orderBy(roles.name);
  const permCounts = await db
    .select({ roleId: rolePermissions.roleId, n: count() })
    .from(rolePermissions)
    .groupBy(rolePermissions.roleId);
  const userCounts = await db
    .select({ roleId: userRoles.roleId, n: count() })
    .from(userRoles)
    .groupBy(userRoles.roleId);
  const p = new Map(permCounts.map((r) => [r.roleId, Number(r.n)]));
  const u = new Map(userCounts.map((r) => [r.roleId, Number(r.n)]));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    is_system: r.isSystem,
    permission_count: p.get(r.id) ?? 0,
    user_count: u.get(r.id) ?? 0,
  }));
}

export async function getGrants(roleId: string): Promise<Grant[]> {
  const rows = await db
    .select({ permission: permissions.key, scope: rolePermissions.scope })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(rolePermissions.roleId, roleId))
    .orderBy(permissions.key);
  return rows.map((r) => ({ permission: r.permission, scope: r.scope as Scope }));
}

export async function get(id: string) {
  const [role] = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!role) throw notFound('Role not found');
  return { role, grants: await getGrants(id) };
}

export async function create(name: string, description?: string) {
  const [dupe] = await db.select({ id: roles.id }).from(roles).where(eq(roles.name, name)).limit(1);
  if (dupe) throw new AppError(409, 'CONFLICT', 'A role with this name already exists');
  const [row] = await db.insert(roles).values({ name, description, isSystem: false }).returning();
  return row!;
}

/** Replaces a role's grants. The Super Admin role is code-managed to prevent accidental lock-out. */
export async function setGrants(id: string, grants: Grant[]) {
  const { role, grants: before } = await get(id);
  if (role.name === PROTECTED_ROLE) {
    throw new AppError(
      422,
      'BUSINESS_RULE',
      'Super Administrator permissions are managed in code and cannot be edited here',
    );
  }
  const known = new Set<string>(PERMISSIONS);
  const bad = grants.filter((g) => !known.has(g.permission)).map((g) => g.permission);
  if (bad.length) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Unknown permission(s): ${[...new Set(bad)].join(', ')}`,
      [{ field: 'grants', issue: 'unknown permission' }],
    );
  }
  const unique = [...new Map(grants.map((g) => [`${g.permission}|${g.scope}`, g])).values()];

  const permRows = await db.select().from(permissions);
  const permId = new Map(permRows.map((p) => [p.key, p.id]));

  await db.transaction(async (tx) => {
    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id));
    for (let i = 0; i < unique.length; i += 500) {
      await tx
        .insert(rolePermissions)
        .values(
          unique
            .slice(i, i + 500)
            .map((g) => ({ roleId: id, permissionId: permId.get(g.permission)!, scope: g.scope })),
        );
    }
  });
  return { role, before, after: await getGrants(id) };
}

export const permissionCatalogue = () => PERMISSIONS;
