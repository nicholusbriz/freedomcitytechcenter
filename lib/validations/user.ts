import { z } from 'zod';

export const userRoleSchema = z.enum(['user', 'tutor', 'admin', 'super_admin']);

export const userSchema = z.object({
  id: z.string().optional(),
  _id: z.string().optional(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  role: userRoleSchema,
  assignedTutorId: z.string().nullable().optional(),
  profileImage: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
  createdAt: z.union([z.string(), z.date()]).optional(),
  updatedAt: z.union([z.string(), z.date()]).optional(),
  lastLoginAt: z.union([z.string(), z.date()]).nullable().optional(),
  status: z.enum(['active', 'inactive', 'graduated', 'dropped']).optional(),
  internship: z
    .object({
      isDoing: z.boolean(),
      name: z.string().nullable(),
    })
    .optional(),
});

export const usersListSchema = z.object({
  users: z.array(userSchema),
});

export const authUserResponseSchema = z.object({
  user: userSchema,
  token: z.string().optional(),
});

export const messageResponseSchema = z.object({
  message: z.string(),
  devCode: z.string().optional(),
});
