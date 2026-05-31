import { z } from 'zod';

export const semesterResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean(),
  submissionDeadline: z.string(),
  gradingDeadline: z.string(),
  canEdit: z.boolean(),
  createdAt: z.string(),
});

export const courseResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  credits: z.number(),
  grade: z.string().nullable(),
  gradePoints: z.number().nullable(),
  currentWeekGrade: z.string().nullable(),
  currentWeekGradePoints: z.number().nullable(),
  currentWeekNumber: z.number().nullable(),
  lastUpdatedAt: z.string().nullable(),
});

export const submissionResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  semesterId: z.string(),
  courses: z.array(courseResponseSchema),
  takesReligion: z.boolean(),
  submittedAt: z.string(),
  lastEditedAt: z.string(),
  overallGPA: z.number(),
  totalCredits: z.number(),
  enrollmentType: z.enum(['full-time', 'part-time']),
  status: z.enum(['pending', 'in-progress', 'completed']),
});

export const mySubmissionResponseSchema = z.object({
  semester: semesterResponseSchema.nullable(),
  submission: submissionResponseSchema.nullable(),
  assignedTutor: z
    .object({
      name: z.string(),
      email: z.string(),
    })
    .nullable(),
});

export const directoryUserSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  courses: z.array(z.string()),
  takesReligion: z.boolean(),
  internship: z.object({
    isDoing: z.boolean(),
    name: z.string().nullable(),
  }),
});

const gradingStatusSchema = z.enum(['no-submission', 'pending', 'in-progress', 'completed']);

export const assignedUserSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  submission: submissionResponseSchema.nullable(),
  gradingStatus: gradingStatusSchema,
  courseCount: z.number(),
  gradedCount: z.number(),
  ungradedCount: z.number(),
  totalGradable: z.number(),
  takesReligion: z.boolean(),
  internship: z.object({
    isDoing: z.boolean(),
    name: z.string().nullable(),
  }),
  submittedAt: z.string().nullable(),
});

export const adminUserSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  status: z.string(),
  credits: z.number(),
  gpa: z.number(),
  enrollmentType: z.enum(['full-time', 'part-time']),
  internship: z.object({
    isDoing: z.boolean(),
    name: z.string().nullable(),
  }),
  assignedTutorId: z.string().nullable(),
  assignedTutorName: z.string().nullable(),
  submissionId: z.string().nullable(),
  submission: submissionResponseSchema.nullable(),
  gradingStatus: gradingStatusSchema,
  gradedCount: z.number(),
  ungradedCount: z.number(),
  totalGradable: z.number(),
  takesReligion: z.boolean(),
});

export const gradeLogSchema = z.object({
  id: z.string(),
  changedAt: z.string(),
  userName: z.string(),
  courseName: z.string(),
  oldGrade: z.string().nullable(),
  newGrade: z.string(),
  changedByName: z.string(),
  changedByRole: z.string(),
  semesterName: z.string(),
});

export const reportsSchema = z.object({
  stats: z.object({
    totalActiveUsers: z.number(),
    averageGpa: z.number(),
    fullTimeCount: z.number(),
    partTimeCount: z.number(),
    internshipCount: z.number(),
    atRiskCount: z.number(),
    unassignedUsers: z.number(),
    submissionRate: z.number(),
    gradedRate: z.number(),
  }),
  pipeline: z.object({
    noSubmission: z.number(),
    submittedUngraded: z.number(),
    partiallyGraded: z.number(),
    fullyGraded: z.number(),
  }),
  tutorWorkload: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      userCount: z.number(),
      pendingGrades: z.number(),
    })
  ),
  recentGradeChanges: z.array(
    z.object({
      id: z.string(),
      changedAt: z.string(),
      userName: z.string(),
      courseName: z.string(),
      oldGrade: z.string().nullable(),
      newGrade: z.string(),
      changedByName: z.string(),
    })
  ),
  atRiskUsers: z.array(
    z.object({ id: z.string(), name: z.string(), gpa: z.number() })
  ),
  semester: z.string().nullable(),
});

export type Submission = z.infer<typeof submissionResponseSchema>;
export type DirectoryUser = z.infer<typeof directoryUserSchema>;
export type AssignedUser = z.infer<typeof assignedUserSchema>;
export type AdminUser = z.infer<typeof adminUserSchema>;
