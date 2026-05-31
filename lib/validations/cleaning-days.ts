import { z } from 'zod';

export const registerCleaningDaySchema = z.object({
  cleaningDayId: z.string().min(1),
});

export const requestChangeSchema = z.object({
  requestedNewDayId: z.string().min(1),
});

export const createWeekSchema = z.object({
  startDate: z.string().min(1),
  capacityLimit: z.coerce.number().int().min(1).max(50).default(4),
  weekLabel: z.string().optional(),
});

export const adjustCapacitySchema = z.object({
  capacityLimit: z.coerce.number().int().min(1).max(50),
});

export const manualAssignSchema = z.object({
  userId: z.string().min(1),
  cleaningDayId: z.string().min(1),
});

export const toggleDaySchema = z.object({
  isOpen: z.boolean(),
});

export const toggleEditsSchema = z.object({
  enabled: z.boolean(),
});

export const markAttendanceSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(['present', 'absent']),
});
