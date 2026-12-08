import { and, count, eq, gt, ilike, inArray, isNull, ne, or } from 'drizzle-orm';
import type { CreateUserInput, ListQuery, UpdateUserInput, UserSummary } from '@hsms/shared';
import { db } from '../../db/client';
import { roles, userRoles, users } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, notFound } from '../../utils/errors';
import { generateTempPassword, hashPassword } from '../../utils/password';
import { revokeAllSessions } from '../auth/auth.service';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Executor = typeof db | Tx;

const rule = (message: string) => new AppError(422, 'BUSINESS_RULE', message);
const conflict = (message: string) => new AppError(409, 'CONFLICT', message);

const cols = {
  id: users.id,
  fullName: users.fullName,
  email: users.email,
  phone: users.phone,
  status: users.status,
  mustChangePassword: users.mustChangePassword,
  lastLoginAt: users.lastLoginAt,
  createdAt: users.createdAt,
};

type Row = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  status: 'active' | 'inactive' | 'locked';
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

const toSummary = (r: Row, roleNames: string[]): UserSummary => ({
  id: r.id,
  full_name: r.fullName,
  email: r.email,
  phone: r.phone,
  status: r.status,
  must_change_password: r.mustChangePassword,
  last_login_at: r.lastLoginAt?.toISOString() ?? null,
  created_at: r.createdAt.toISOString(),
  roles: roleNames,
});

async function rolesByUser(ex: Executor, ids: string[]) {
  const map = new Map<string, string[]>();
  if (ids.length === 0) return map;
  const rows = await ex
    .select({ userId: userRoles.userId, name: roles.name })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(inArray(userRoles.userId, ids));
  for (const r of rows) map.set(r.userId, [...(map.get(r.userId) ?? []), r.name]);
  return map;
}

const escapeLike = (v: string) => v.replace(/[\\%_]/g, '\\$&');

export async function list(q: ListQuery) {
  const where = q.q
    ? or(
        ilike(users.fullName, `%${escapeLike(q.q)}%`),
        ilike(users.email, `%${escapeLike(q.q)}%`),
        ilike(users.phone, `%${escapeLike(q.q)}%`),
      )
    : undefined;
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(users).where(where);
  const rows = await db
    .select(cols)
    .from(users)
    .where(where)
    .orderBy(users.fullName)
    .limit(q.page_size)
    .offset((q.page - 1) * q.page_size);
  const roleMap = await rolesByUser(
    db,
    rows.map((r) => r.id),
  );
  return {
    data: rows.map((r) => toSummary(r, roleMap.get(r.id) ?? [])),
    total: Number(total),
  };
}

export async function get(id: string): Promise<UserSummary> {
  const [row] = await db.select(cols).from(users).where(eq(users.id, id)).limit(1);
  if (!row) throw notFound('User not found');
  const roleMap = await rolesByUser(db, [id]);
  return toSummary(row, roleMap.get(id) ?? []);
}

/** Active Super Admins other than `exceptUserId` — used to prevent locking everyone out. */
async function otherActiveSuperAdmins(ex: Executor, exceptUserId: string) {
  const rows = await ex
    .select({ id: users.id })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .innerJoin(users, eq(users.id, userRoles.userId))
    .where(
      and(
        eq(roles.name, 'SUPER_ADMIN'),
        eq(users.status, 'active'),
        ne(users.id, exceptUserId),
        or(isNull(userRoles.validTo), gt(userRoles.validTo, new Date())),
      ),
    );
  return rows.length;
}

async function isSuperAdmin(ex: Executor, userId: string) {
  const rows = await ex
    .select({ id: userRoles.id })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(eq(userRoles.userId, userId), eq(roles.name, 'SUPER_ADMIN')));
  return rows.length > 0;
}

async function resolveRoles(ex: Executor, actor: Principal, names: string[]) {
  const unique = [...new Set(names)];
  const rows = await ex.select().from(roles).where(inArray(roles.name, unique));
  const missing = unique.filter((n) => !rows.some((r) => r.name === n));
  if (missing.length) {
    throw new AppError(400, 'VALIDATION_ERROR', `Unknown role(s): ${missing.join(', ')}`, [
      { field: 'roles', issue: `Unknown role(s): ${missing.join(', ')}` },
    ]);
  }
  if (unique.includes('SUPER_ADMIN') && !actor.roles.includes('SUPER_ADMIN')) {
    throw rule('Only a Super Administrator can assign the Super Administrator role');
  }
  return rows;
}

export async function create(actor: Principal, input: CreateUserInput) {
  const conds = [
    input.email ? eq(users.email, input.email) : undefined,
    input.phone ? eq(users.phone, input.phone) : undefined,
  ].filter((c) => c !== undefined);
  const dupe = await db
    .select({ id: users.id })
    .from(users)
    .where(or(...conds))
    .limit(1);
  if (dupe.length) throw conflict('A user with this email or phone already exists');

  const temporaryPassword = generateTempPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  const id = await db.transaction(async (tx) => {
    const roleRows = await resolveRoles(tx, actor, input.roles);
    const [u] = await tx
      .insert(users)
      .values({
        fullName: input.full_name,
        email: input.email ?? null,
        phone: input.phone ?? null,
        passwordHash,
        mustChangePassword: true,
      })
      .returning({ id: users.id });
    await tx.insert(userRoles).values(roleRows.map((r) => ({ userId: u!.id, roleId: r.id })));
    return u!.id;
  });

  return { user: await get(id), temporaryPassword };
}

export async function update(id: string, input: UpdateUserInput) {
  const before = await get(id);
  const conds = [
    input.email ? eq(users.email, input.email) : undefined,
    input.phone ? eq(users.phone, input.phone) : undefined,
  ].filter((c) => c !== undefined);
  if (conds.length) {
    const dupe = await db
      .select({ id: users.id })
      .from(users)
      .where(and(or(...conds), ne(users.id, id)))
      .limit(1);
    if (dupe.length) throw conflict('Another user already has this email or phone');
  }
  const next = {
    fullName: input.full_name ?? before.full_name,
    email: input.email === undefined ? before.email : input.email,
    phone: input.phone === undefined ? before.phone : input.phone,
  };
  if (!next.email && !next.phone) throw rule('A user needs an email or a phone number');
  await db
    .update(users)
    .set({ ...next, updatedAt: new Date() })
    .where(eq(users.id, id));
  return { before, after: await get(id) };
}

export async function setStatus(actor: Principal, id: string, status: 'active' | 'inactive') {
  const before = await get(id);
  if (status === 'inactive') {
    if (id === actor.userId) throw rule('You cannot deactivate your own account');
    if ((await isSuperAdmin(db, id)) && (await otherActiveSuperAdmins(db, id)) === 0) {
      throw rule('At least one active Super Administrator must remain');
    }
  }
  await db.update(users).set({ status, updatedAt: new Date() }).where(eq(users.id, id));
  if (status === 'inactive') await revokeAllSessions(id);
  return { before, after: await get(id) };
}

export async function resetPassword(id: string) {
  await get(id); // 404 if missing
  const temporaryPassword = generateTempPassword();
  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(temporaryPassword),
      mustChangePassword: true,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));
  await revokeAllSessions(id);
  return temporaryPassword;
}

export async function setRoles(actor: Principal, id: string, names: string[]) {
  const before = await get(id);
  await db.transaction(async (tx) => {
    const roleRows = await resolveRoles(tx, actor, names);
    const losingSuperAdmin = before.roles.includes('SUPER_ADMIN') && !names.includes('SUPER_ADMIN');
    if (losingSuperAdmin) {
      if (id === actor.userId) throw rule('You cannot remove your own Super Administrator role');
      if ((await otherActiveSuperAdmins(tx, id)) === 0) {
        throw rule('At least one active Super Administrator must remain');
      }
      if (!actor.roles.includes('SUPER_ADMIN')) {
        throw rule('Only a Super Administrator can remove the Super Administrator role');
      }
    }
    await tx.delete(userRoles).where(eq(userRoles.userId, id));
    await tx.insert(userRoles).values(roleRows.map((r) => ({ userId: id, roleId: r.id })));
  });
  return { before, after: await get(id) };
}
