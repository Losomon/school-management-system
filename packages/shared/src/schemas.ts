import { z } from 'zod';
import { checkPassword } from './password';
import { SCOPES } from './scopes';

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254), // email or phone
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const idParam = z.object({ id: z.string().uuid() });

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(25),
  q: z.string().trim().max(100).optional(),
  sort: z.string().max(50).optional(),
});
export type ListQuery = z.infer<typeof listQuery>;

// ---------- passwords ----------
export const passwordSchema = z
  .string()
  .max(128)
  .superRefine((v, ctx) => {
    const msg = checkPassword(v);
    if (msg) ctx.addIssue({ code: 'custom', message: msg });
  });

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(200),
  new_password: passwordSchema,
});
export const forgotPasswordSchema = z.object({ identifier: z.string().trim().min(3).max(254) });
export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(200),
  new_password: passwordSchema,
});

// ---------- users & roles ----------
const email = z.string().trim().toLowerCase().email().max(254);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{9,15}$/, 'Use digits only, e.g. +254712345678');

export const createUserSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120),
    email: email.optional(),
    phone: phone.optional(),
    roles: z.array(z.string().min(2).max(50)).min(1).max(10),
  })
  .refine((v) => v.email || v.phone, {
    message: 'Provide an email or a phone number',
    path: ['email'],
  });
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120).optional(),
    email: email.nullable().optional(),
    phone: phone.nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const setUserRolesSchema = z.object({
  roles: z.array(z.string().min(2).max(50)).min(1).max(10),
});

export const setRolePermissionsSchema = z.object({
  grants: z
    .array(z.object({ permission: z.string().min(3).max(80), scope: z.enum(SCOPES) }))
    .max(1500),
});
export const createRoleSchema = z.object({
  name: z.string().regex(/^[A-Z][A-Z0-9_]{2,40}$/, 'Use UPPER_SNAKE_CASE, e.g. EXAM_COORDINATOR'),
  description: z.string().trim().max(200).optional(),
});

export const auditQuery = listQuery.extend({
  user_id: z.string().uuid().optional(),
  action: z.string().trim().max(80).optional(),
  resource: z.string().trim().max(80).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

// ---------- response shapes ----------
export interface MeResponse {
  id: string;
  name: string;
  email: string | null;
  roles: string[];
  permissions: Record<string, string[]>; // permission key -> scopes
  must_change_password: boolean;
}

export interface UserSummary {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  status: 'active' | 'inactive' | 'locked';
  must_change_password: boolean;
  last_login_at: string | null;
  created_at: string;
  roles: string[];
}

export interface RoleSummary {
  id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permission_count: number;
  user_count: number;
}

export interface AuditEntry {
  id: string;
  user_id: string | null;
  user_name: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  old_values: unknown;
  new_values: unknown;
  ip: string | null;
  created_at: string;
}
