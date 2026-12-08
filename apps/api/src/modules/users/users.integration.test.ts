import { and, eq } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { db, pool } from '../../db/client';
import { roles, users } from '../../db/schema';
import * as service from './users.service';
import * as roleService from '../roles/roles.service';
import type { Principal } from '../../types';

const integration = process.env.HSMS_INTEGRATION === '1' ? describe : describe.skip;

const actor: Principal = {
  userId: 'integration-actor',
  name: 'Integration Actor',
  email: 'actor@example.test',
  roles: ['SUPER_ADMIN'],
  mustChangePassword: false,
  permissions: {},
};

integration('user and role management (PostgreSQL integration)', () => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let userId: string | undefined;
  let roleId: string | undefined;

  afterAll(async () => {
    if (userId) await service.setStatus(actor, userId, 'inactive').catch(() => undefined);
    if (roleId) await db.delete(roles).where(eq(roles.id, roleId)).catch(() => undefined);
    await pool.end();
  });

  it('creates, updates, lists, and deactivates a user and manages a custom role', async () => {
    const [role] = await roleService.create(`integration-${suffix}`, 'integration fixture');
    roleId = role.id;

    const created = await service.create(actor, {
      full_name: `Integration User ${suffix}`,
      email: `integration-${suffix}@example.test`,
      phone: null,
      roles: [role.name],
    });
    userId = created.user.id;

    expect((await service.get(userId)).roles).toContain(role.name);

    await service.update(userId, { full_name: 'Updated Integration User' });
    const listing = await service.list({ page: 1, page_size: 100, q: suffix });
    expect(listing.data.some((u) => u.id === userId && u.full_name === 'Updated Integration User')).toBe(true);
    const [stored] = await db.select({ mustChangePassword: users.mustChangePassword, passwordHash: users.passwordHash }).from(users).where(and(eq(users.id, userId), eq(users.status, 'active')));
    expect(stored?.mustChangePassword).toBe(true);
    expect(stored?.passwordHash).not.toBe('replacement-password-123');

    await service.setStatus(actor, userId, 'inactive');
    expect((await db.select({ status: users.status }).from(users).where(eq(users.id, userId)))[0]?.status).toBe('inactive');
    await db.delete(roles).where(eq(roles.id, roleId));
    roleId = undefined;
  });
});
