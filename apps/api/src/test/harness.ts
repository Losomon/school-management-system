import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import jwt from 'jsonwebtoken';
import { resolve } from 'node:path';
import { env } from '../config/env';
import * as schema from '../db/schema';
import { roles, userRoles, users } from '../db/schema';
import { seedDatabase } from '../db/seed-core';
import { hashPassword } from '../utils/password';

/**
 * Integration tests run against an isolated local PostgreSQL test database (hsms_test),
 * so they exercise the real schema, migrations, and constraints without PGlite limitations.
 */
export async function createTestDb() {
  const pool = new pg.Pool({
    connectionString: process.env.TEST_DATABASE_URL ?? 'postgres://hsms:hsms@localhost:5432/hsms_test',
    max: 5,
  });
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder: resolve(__dirname, '../../drizzle') });
  return db;
}
export type TestDb = Awaited<ReturnType<typeof createTestDb>>;

export const ADMIN_EMAIL = 'admin@test.local';
export const ADMIN_PASSWORD = 'Admin-Pass-2026!';

export async function seedTestDb(db: TestDb) {
  const result = await seedDatabase(db, {
    adminEmail: ADMIN_EMAIL,
    adminPassword: ADMIN_PASSWORD,
    bcryptCost: 4,
  });
  return result;
}

export const tokenFor = (userId: string) =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: 300 });

/** Create a user directly in the DB (bypasses the API), with a role and a known password. */
export async function makeUser(
  db: TestDb,
  o: { email: string; role: string; password?: string; mustChange?: boolean; name?: string },
) {
  const [u] = await db
    .insert(users)
    .values({
      email: o.email,
      fullName: o.name ?? o.email,
      passwordHash: await hashPassword(o.password ?? 'Known-Pass-2026!', 4),
      mustChangePassword: o.mustChange ?? false,
    })
    .returning({ id: users.id });
  const [r] = await db.select().from(roles).where(eq(roles.name, o.role));
  await db.insert(userRoles).values({ userId: u!.id, roleId: r!.id });
  return u!.id;
}

/** Admin who has already changed the seeded password. */
export async function clearForcedChange(db: TestDb, email: string) {
  await db.update(users).set({ mustChangePassword: false }).where(eq(users.email, email));
}
