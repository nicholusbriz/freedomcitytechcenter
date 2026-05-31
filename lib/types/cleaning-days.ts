import { z } from 'zod';

export const cleaningDaySchema = z.object({
  id: z.string(),
  dayOfWeek: z.string(),
  cleaningDate: z.string(),
  capacityLimit: z.number(),
  currentRegistrations: z.number(),
  isOpen: z.boolean(),
  isFull: z.boolean(),
  spotsLeft: z.number(),
  weekLabel: z.string().optional(),
});

export const cleaningStudentSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
});

export const cleaningRegistrationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  cleaningDayId: z.string(),
  changeRequested: z.boolean(),
  requestedNewDayId: z.string().nullable(),
  attendanceStatus: z.string(),
  user: cleaningStudentSchema.optional(),
  requestedDay: cleaningDaySchema.nullable().optional(),
});

export const studentCleaningDashboardSchema = z.object({
  editsEnabled: z.boolean(),
  myRegistration: cleaningRegistrationSchema.nullable(),
  myDay: cleaningDaySchema.nullable(),
  classmates: z.array(cleaningStudentSchema),
  availableDays: z.array(cleaningDaySchema),
  changeRequestDays: z.array(cleaningDaySchema),
  allDays: z.array(
    cleaningDaySchema.extend({
      registeredStudents: z.array(cleaningStudentSchema),
    })
  ),
});

export const adminCleaningDashboardSchema = z.object({
  editsEnabled: z.boolean(),
  days: z.array(
    cleaningDaySchema.extend({
      students: z.array(cleaningStudentSchema),
    })
  ),
  students: z.array(
    z.object({
      id: z.string(),
      userId: z.string(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string(),
      cleaningDate: z.string().nullable(),
      dayOfWeek: z.string().nullable(),
      changeRequested: z.boolean(),
      requestedDayLabel: z.string().nullable(),
    })
  ),
  changeRequests: z.array(
    z.object({
      userId: z.string(),
      userName: z.string(),
      email: z.string(),
      currentDay: z.string(),
      requestedDay: z.string(),
      registrationId: z.string(),
    })
  ),
});

export type CleaningDay = z.infer<typeof cleaningDaySchema>;
export type StudentCleaningDashboard = z.infer<typeof studentCleaningDashboardSchema>;
export type AdminCleaningDashboard = z.infer<typeof adminCleaningDashboardSchema>;
