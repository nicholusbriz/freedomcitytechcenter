import { z } from 'zod';

export const courseInputSchema = z.object({
  name: z.string().min(1, 'Course name is required').max(200),
  credits: z.number().min(0.5).max(20),
});

export const submitCoursesSchema = z.object({
  courses: z.array(courseInputSchema).min(1, 'Add at least one course'),
  takesReligion: z.boolean(),
});

export const internshipSchema = z.object({
  isDoing: z.boolean(),
  name: z.string().max(200).nullable(),
});

export const gradeUpdateSchema = z.object({
  grade: z.enum(['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E', 'F']),
});

export const bulkAssignSchema = z.object({
  tutorId: z.string().min(1),
  userIds: z.array(z.string().min(1)).min(1),
});

export const userStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'graduated', 'dropped']),
});

export const bulkStatusSchema = z.object({
  userIds: z.array(z.string().min(1)).min(1),
  status: z.enum(['active', 'inactive', 'graduated', 'dropped']),
});
