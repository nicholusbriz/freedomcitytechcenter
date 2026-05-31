import type { z } from 'zod';
import type { userRoleSchema, userSchema } from '@/lib/validations/user';
import type { registerSchema } from '@/lib/validations/auth';

export type UserRole = z.infer<typeof userRoleSchema>;
export type User = z.infer<typeof userSchema>;
export type RegisterData = z.infer<typeof registerSchema>;

export function getUserId(user: Pick<User, 'id' | '_id'>): string {
  return user.id ?? user._id ?? '';
}
