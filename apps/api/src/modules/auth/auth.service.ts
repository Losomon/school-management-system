import { randomUUID } from 'node:crypto';
import { and, eq, gt, isNull, or } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { checkPassword } from '@hsms/shared';
import { env } from '../../config/env';
import { db } from '../../db/client';
import { passwordResets, refreshTokens, users } from '../../db/schema';
import { AppError, unauthenticated } from '../../utils/errors';
import { sendMail } from '../../utils/mailer';
import { hashPassword, randomToken, sha256, verifyPassword } from '../../utils/password';

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const RESET_MINUTES = 30;

// Equalise timing for unknown users (computed lazily so tests can use a low cost)
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword('not-a-real-password'));

export interface Tokens {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  refreshExpiresAt: Date;
}
export interface Ctx {
  ip?: string;
  userAgent?: string;
}

const signAccess = (userId: string) =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL_SECONDS });

async function issueRefresh(userId: string, familyId: string, ctx: Ctx) {
  const raw = randomToken();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await db.insert(refreshTokens).values({
    userId,
    tokenHash: sha256(raw),
    familyId,
    expiresAt,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });
  return { raw, expiresAt };
}

async function newSession(userId: string, ctx: Ctx): Promise<Tokens> {
  const refresh = await issueRefresh(userId, randomUUID(), ctx);
  return {
    accessToken: signAccess(userId),
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshToken: refresh.raw,
    refreshExpiresAt: refresh.expiresAt,
  };
}

const validation = (field: string, message: string) =>
  new AppError(400, 'VALIDATION_ERROR', message, [{ field, issue: message }]);

/** Revoke every active refresh token for a user (password change/reset, deactivation). */
export async function revokeAllSessions(userId: string) {
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)));
}

export async function login(identifier: string, password: string, ctx: Ctx) {
  const id = identifier.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), eq(users.phone, identifier.trim())))
    .limit(1);

  if (!user) {
    await verifyPassword(password, await getDummyHash());
    throw unauthenticated('Invalid credentials');
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError(429, 'RATE_LIMITED', 'Account temporarily locked. Try again later.');
  }

  const ok = user.status === 'active' && (await verifyPassword(password, user.passwordHash));
  if (!ok) {
    const failed = user.failedAttempts + 1;
    await db
      .update(users)
      .set(
        failed >= MAX_FAILED
          ? { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
          : { failedAttempts: failed },
      )
      .where(eq(users.id, user.id));
    throw unauthenticated('Invalid credentials');
  }

  await db
    .update(users)
    .set({ failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  return { user, tokens: await newSession(user.id, ctx) };
}

/** Rotating refresh with reuse detection: replaying a used token revokes the whole family. */
export async function refresh(rawToken: string, ctx: Ctx): Promise<Tokens> {
  const [row] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, sha256(rawToken)))
    .limit(1);
  if (!row) throw unauthenticated('Invalid session');

  if (row.revokedAt) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.familyId, row.familyId));
    throw unauthenticated('Session no longer valid');
  }
  if (row.expiresAt < new Date()) throw unauthenticated('Session expired');

  const [user] = await db.select().from(users).where(eq(users.id, row.userId)).limit(1);
  if (!user || user.status !== 'active') throw unauthenticated('Account not available');

  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, row.id));
  const next = await issueRefresh(user.id, row.familyId, ctx);
  return {
    accessToken: signAccess(user.id),
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshToken: next.raw,
    refreshExpiresAt: next.expiresAt,
  };
}

export async function logout(rawToken: string | undefined) {
  if (!rawToken) return;
  const [row] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, sha256(rawToken)))
    .limit(1);
  if (row) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.familyId, row.familyId));
  }
}

/** Logged-in change (also clears the forced-change flag). Signs out other devices and returns a fresh session. */
export async function changePassword(userId: string, current: string, next: string, ctx: Ctx) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw unauthenticated();
  if (!(await verifyPassword(current, user.passwordHash))) {
    throw validation('current_password', 'Current password is incorrect');
  }
  const policy = checkPassword(next, user.email ?? user.phone);
  if (policy) throw validation('new_password', policy);
  if (await verifyPassword(next, user.passwordHash)) {
    throw validation('new_password', 'New password must be different from the current one');
  }

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(next),
      mustChangePassword: false,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  await revokeAllSessions(userId);
  return newSession(userId, ctx);
}

/** Always succeeds from the caller's point of view (no account enumeration). */
export async function forgotPassword(identifier: string) {
  const id = identifier.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), eq(users.phone, identifier.trim())))
    .limit(1);
  if (!user || user.status !== 'active' || !user.email) return { sent: false, userId: user?.id };

  // invalidate earlier unused tokens
  await db
    .update(passwordResets)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt)));

  const raw = randomToken(32);
  await db.insert(passwordResets).values({
    userId: user.id,
    tokenHash: sha256(raw),
    expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000),
  });
  const link = `${env.WEB_URL}/reset-password?token=${raw}`;
  await sendMail({
    to: user.email,
    subject: 'Reset your school system password',
    text:
      `Hello ${user.fullName},\n\nUse this link to set a new password (valid for ${RESET_MINUTES} minutes):\n${link}\n\n` +
      'If you did not ask for this, you can ignore this email.',
  });
  return { sent: true, userId: user.id };
}

export async function resetPassword(token: string, next: string) {
  const [row] = await db
    .select()
    .from(passwordResets)
    .where(
      and(
        eq(passwordResets.tokenHash, sha256(token)),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!row) throw validation('token', 'This reset link is invalid or has expired');

  const [user] = await db.select().from(users).where(eq(users.id, row.userId)).limit(1);
  if (!user || user.status !== 'active')
    throw validation('token', 'This reset link is invalid or has expired');
  const policy = checkPassword(next, user.email ?? user.phone);
  if (policy) throw validation('new_password', policy);

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(next),
      mustChangePassword: false,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));
  await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, row.id));
  await revokeAllSessions(user.id);
  return user.id;
}
