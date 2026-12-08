import { eq } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { DEFAULT_ROLE_GRANTS, PERMISSIONS, ROLES } from '@hsms/shared';
import { hashPassword } from '../utils/password';
import { permissions, rolePermissions, roles, schools, userRoles, users } from './schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyDb = PgDatabase<any, any>;

export interface SeedOptions {
  adminEmail: string;
  adminPassword: string;
  bcryptCost?: number;
}

/** Idempotent: permissions, roles, default grants and the first Super Admin. */
export async function seedDatabase(db: AnyDb, opts: SeedOptions) {
  const existingSchool = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existingSchool.length === 0) {
    await db.insert(schools).values({ name: 'Default School' });
  }
  await db
    .insert(permissions)
    .values(PERMISSIONS.map((key) => ({ key })))
    .onConflictDoNothing();
  await db
    .insert(roles)
    .values(ROLES.map((name) => ({ name, isSystem: true })))
    .onConflictDoNothing();

  const permRows = await db.select().from(permissions);
  const roleRows = await db.select().from(roles);
  const permId = new Map(permRows.map((p) => [p.key, p.id]));
  const roleId = new Map(roleRows.map((r) => [r.name, r.id]));

  const grantRows = Object.entries(DEFAULT_ROLE_GRANTS).flatMap(([role, grants]) =>
    (grants ?? []).map((g) => ({
      roleId: roleId.get(role)!,
      permissionId: permId.get(g.permission)!,
      scope: g.scope,
    })),
  );
  for (let i = 0; i < grantRows.length; i += 500) {
    await db
      .insert(rolePermissions)
      .values(grantRows.slice(i, i + 500))
      .onConflictDoNothing();
  }

  const email = opts.adminEmail.toLowerCase();
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let adminId = existing[0]?.id;
  let created = false;
  if (!adminId) {
    const [row] = await db
      .insert(users)
      .values({
        email,
        fullName: 'System Administrator',
        passwordHash: await hashPassword(opts.adminPassword, opts.bcryptCost),
        mustChangePassword: true,
      })
      .returning({ id: users.id });
    adminId = row!.id;
    created = true;
  }
  await db
    .insert(userRoles)
    .values({ userId: adminId, roleId: roleId.get('SUPER_ADMIN')! })
    .onConflictDoNothing();

  return { adminId, created, permissions: permRows.length, roles: roleRows.length };
}
