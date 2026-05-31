import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/errors';
import { parseResponse } from '@/lib/api/parse';
import {
  authUserResponseSchema,
  messageResponseSchema,
  userSchema,
  usersListSchema,
} from '@/lib/validations/user';
import {
  adminUserSchema,
  assignedUserSchema,
  directoryUserSchema,
  gradeLogSchema,
  mySubmissionResponseSchema,
  reportsSchema,
  submissionResponseSchema,
} from '@/lib/types/academics';
import type { RegisterData, User } from '@/lib/types/user';
import {
  adminCleaningDashboardSchema,
  studentCleaningDashboardSchema,
} from '@/lib/types/cleaning-days';
import { z } from 'zod';

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    schema: z.ZodType<T>,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const fetchOptions = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string> | undefined),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(endpoint, {
      ...fetchOptions,
      headers,
      credentials: 'include',
    });

    if (response.status === 401) {
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/dashboard')) {
        window.location.href = '/';
      }
      throw new ApiError('Session expired. Please sign in again.', 401);
    }

    return parseResponse(response, schema);
  }

  async getCurrentUser(): Promise<User | null> {
    const response = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: 'include' });
    if (response.status === 401) return null;
    return parseResponse(response, userSchema);
  }

  login(email: string, password: string) {
    return this.request(API_ENDPOINTS.AUTH.LOGIN, authUserResponseSchema, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  register(data: RegisterData) {
    return this.request(API_ENDPOINTS.AUTH.REGISTER, authUserResponseSchema, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout() {
    try {
      await this.request(API_ENDPOINTS.AUTH.LOGOUT, messageResponseSchema, {
        method: 'POST',
      });
    } catch {
      // Allow local sign-out even if the request fails
    }
  }

  forgotPassword(email: string) {
    return this.request(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, messageResponseSchema, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  resetPassword(email: string, code: string, newPassword: string) {
    return this.request(API_ENDPOINTS.AUTH.RESET_PASSWORD, messageResponseSchema, {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  }

  getAllUsers() {
    return this.request(API_ENDPOINTS.USERS.ALL, usersListSchema);
  }

  updateUserRole(userId: string, role: string) {
    return this.request(API_ENDPOINTS.USERS.ADMIN_ROLE(userId), userSchema, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  }

  deleteUser(userId: string) {
    return this.request(API_ENDPOINTS.USERS.ADMIN_DELETE(userId), messageResponseSchema, {
      method: 'DELETE',
    });
  }

  getMySubmission() {
    return this.request(API_ENDPOINTS.ACADEMICS.MY_SUBMISSION, mySubmissionResponseSchema);
  }

  submitCourses(data: { courses: { name: string; credits: number }[]; takesReligion: boolean }) {
    return this.request(API_ENDPOINTS.ACADEMICS.SUBMIT_COURSES, z.object({ submission: submissionResponseSchema }), {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateInternship(data: { isDoing: boolean; name: string | null }) {
    return this.request(
      API_ENDPOINTS.ACADEMICS.INTERNSHIP,
      z.object({ internship: z.object({ isDoing: z.boolean(), name: z.string().nullable() }) }),
      { method: 'PUT', body: JSON.stringify(data) }
    );
  }

  searchDirectory(search: string) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    return this.request(
      `${API_ENDPOINTS.DIRECTORY.USERS}?${params}`,
      z.object({ users: z.array(directoryUserSchema) })
    );
  }

  getAssignedUsers(filter: string, search: string) {
    const params = new URLSearchParams({ filter, search });
    return this.request(
      `${API_ENDPOINTS.ACADEMICS.ASSIGNED_USERS}?${params}`,
      z.object({
        semester: z.object({ id: z.string(), name: z.string() }).nullable(),
        users: z.array(assignedUserSchema),
      })
    );
  }

  getAdminUsers(queryString: string) {
    return this.request(
      `${API_ENDPOINTS.ACADEMICS.USERS}?${queryString}`,
      z.object({ users: z.array(adminUserSchema), semester: z.string().nullable() })
    );
  }

  bulkAssignTutor(data: { tutorId: string; userIds: string[] }) {
    return this.request(API_ENDPOINTS.ACADEMICS.BULK_ASSIGN_TUTOR, messageResponseSchema, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  getGradeLogs(queryString: string) {
    return this.request(
      `${API_ENDPOINTS.ACADEMICS.GRADE_LOGS}?${queryString}`,
      z.object({ logs: z.array(gradeLogSchema) })
    );
  }

  getReports() {
    return this.request(API_ENDPOINTS.ACADEMICS.REPORTS, reportsSchema);
  }

  getTutors() {
    return this.request(
      API_ENDPOINTS.USERS.ALL,
      usersListSchema
    ).then((data) => ({
      tutors: data.users.filter((u) => u.role === 'tutor'),
    }));
  }

  getStaff() {
    return this.request(
      API_ENDPOINTS.ACADEMICS.STAFF,
      z.object({
        staff: z.array(
          z.object({
            id: z.string(),
            firstName: z.string(),
            lastName: z.string(),
            email: z.string(),
            role: z.string(),
          })
        ),
      })
    );
  }

  getWeeklyGrades() {
    return this.request(
      API_ENDPOINTS.ACADEMICS.WEEKLY_GRADES,
      z.object({
        weeklyGrades: z.array(
          z.object({
            id: z.string(),
            submissionId: z.string(),
            studentId: z.string(),
            semesterId: z.string(),
            courseIndex: z.number(),
            courseName: z.string(),
            weekNumber: z.number(),
            grade: z.string(),
            gradePoints: z.number(),
            gradedBy: z.string(),
            gradedByName: z.string(),
            gradedByRole: z.string(),
            gradedAt: z.string(),
          })
        ),
        submissionId: z.string().nullable(),
      })
    );
  }

  getCourseWeeklyGrades(submissionId: string, courseIndex: number) {
    return this.request(
      API_ENDPOINTS.ACADEMICS.COURSE_WEEKLY_GRADES(submissionId, courseIndex),
      z.object({
        weeklyGrades: z.array(
          z.object({
            id: z.string(),
            submissionId: z.string(),
            studentId: z.string(),
            semesterId: z.string(),
            courseIndex: z.number(),
            courseName: z.string(),
            weekNumber: z.number(),
            grade: z.string(),
            gradePoints: z.number(),
            gradedBy: z.string(),
            gradedByName: z.string(),
            gradedByRole: z.string(),
            gradedAt: z.string(),
          })
        ),
      })
    );
  }

  submitWeeklyGrade(data: {
    submissionId: string;
    courseIndex: number;
    weekNumber: number;
    grade: string;
  }) {
    return this.request(
      API_ENDPOINTS.ACADEMICS.SUBMIT_WEEKLY_GRADE,
      z.object({ success: z.boolean(), message: z.string() }),
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  getStudentProfile(id: string) {
    return this.request(
      API_ENDPOINTS.USERS.PROFILE_BY_ID(id),
      z.object({
        user: z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string().nullable(),
          role: z.string(),
          bio: z.string().nullable(),
          profileImage: z.string().nullable(),
          internship: z.object({
            isDoing: z.boolean(),
            name: z.string().nullable(),
            company: z.string().nullable().optional(),
            role: z.string().nullable().optional(),
          }),
          courses: z.array(z.object({ name: z.string(), code: z.string() })),
          takesReligion: z.boolean(),
          cleaningDay: z.any().nullable().optional(),
        }),
        semester: z.object({
          id: z.string(),
          name: z.string(),
          isActive: z.boolean(),
          submissionDeadline: z.string(),
          gradingDeadline: z.string(),
          canEdit: z.boolean(),
          createdAt: z.string(),
        }).nullable().optional(),
        submission: z.any().nullable().optional(),
      })
    );
  }

  getCurrentUserProfile() {
    return this.request(
      API_ENDPOINTS.USERS.PROFILE,
      z.object({
        user: z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string(),
          role: z.string(),
          profileImage: z.string().nullable(),
          bio: z.string().nullable(),
          internship: z.object({
            isDoing: z.boolean(),
            name: z.string().nullable(),
            company: z.string().nullable().optional(),
            role: z.string().nullable().optional(),
          }),
          courses: z.array(z.object({ name: z.string(), code: z.string() })),
          takesReligion: z.boolean(),
          cleaningDay: z.any().nullable().optional(),
          assignedTutor: z
            .object({
              id: z.string(),
              firstName: z.string(),
              lastName: z.string(),
              email: z.string(),
            })
            .nullable()
            .optional(),
        }),
      })
    );
  }

  updateStudentProfile(data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    profileImage?: string | null;
    bio?: string | null;
    internship?: {
      isDoing: boolean;
      name?: string | null;
      company?: string | null;
      role?: string | null;
    };
    courses?: Array<{ name: string; code: string }>;
    takesReligion?: boolean;
  }) {
    return this.request(
      API_ENDPOINTS.USERS.PROFILE,
      z.object({
        message: z.string(),
        user: z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string(),
          profileImage: z.string().nullable(),
          bio: z.string().nullable(),
          internship: z.object({
            isDoing: z.boolean(),
            name: z.string().nullable(),
            company: z.string().nullable().optional(),
            role: z.string().nullable().optional(),
          }),
          courses: z.array(z.object({ name: z.string(), code: z.string() })),
          takesReligion: z.boolean(),
        }),
      }),
      { method: 'PATCH', body: JSON.stringify(data) }
    );
  }

  getStudentCleaningDashboard() {
    return this.request(API_ENDPOINTS.CLEANING.USER_DASHBOARD, studentCleaningDashboardSchema);
  }

  registerCleaningDay(cleaningDayId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.REGISTER,
      z.object({ message: z.string() }),
      { method: 'POST', body: JSON.stringify({ cleaningDayId }) }
    );
  }

  requestCleaningDayChange(requestedNewDayId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.REQUEST_CHANGE,
      z.object({ message: z.string() }),
      { method: 'POST', body: JSON.stringify({ requestedNewDayId }) }
    );
  }

  getAdminCleaningDashboard() {
    return this.request(API_ENDPOINTS.CLEANING.ADMIN_DASHBOARD, adminCleaningDashboardSchema);
  }

  createCleaningWeek(startDate: string, capacityLimit: number, weekLabel?: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.CREATE_WEEK,
      z.object({ message: z.string(), days: z.array(z.unknown()) }),
      { method: 'POST', body: JSON.stringify({ startDate, capacityLimit, weekLabel }) }
    );
  }

  adjustCleaningDayCapacity(dayId: string, capacityLimit: number) {
    return this.request(
      API_ENDPOINTS.CLEANING.DAY(dayId),
      z.object({ day: z.unknown() }),
      { method: 'PATCH', body: JSON.stringify({ capacityLimit }) }
    );
  }

  markCleaningAttendance(userId: string, status: 'present' | 'absent') {
    return this.request(
      API_ENDPOINTS.CLEANING.MARK_ATTENDANCE,
      z.object({ message: z.string(), attendanceStatus: z.string() }),
      { method: 'POST', body: JSON.stringify({ userId, status }) }
    );
  }

  toggleCleaningDayOpen(dayId: string, isOpen: boolean) {
    return this.request(
      API_ENDPOINTS.CLEANING.DAY(dayId),
      z.object({ day: z.unknown() }),
      { method: 'PATCH', body: JSON.stringify({ isOpen }) }
    );
  }

  toggleCleaningEdits(enabled: boolean) {
    return this.request(
      API_ENDPOINTS.CLEANING.TOGGLE_EDITS,
      z.object({ message: z.string(), editsEnabled: z.boolean() }),
      { method: 'POST', body: JSON.stringify({ enabled }) }
    );
  }

  manualAssignCleaning(userId: string, cleaningDayId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.MANUAL_ASSIGN,
      z.object({ message: z.string() }),
      { method: 'POST', body: JSON.stringify({ userId, cleaningDayId }) }
    );
  }

  removeCleaningRegistration(userId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.REGISTRATION(userId),
      z.object({ message: z.string() }),
      { method: 'DELETE' }
    );
  }

  deleteCleaningDay(dayId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.DAY(dayId),
      z.object({ message: z.string() }).or(z.object({ error: z.string() })).or(z.object({})),
      { method: 'DELETE' }
    );
  }

  searchUnassignedCleaningUsers(q: string) {
    return this.request(
      `${API_ENDPOINTS.CLEANING.SEARCH_USERS}?q=${encodeURIComponent(q)}`,
      z.object({
        users: z.array(
          z.object({
            id: z.string(),
            firstName: z.string(),
            lastName: z.string(),
            email: z.string(),
          })
        ),
      })
    );
  }

  approveCleaningChange(userId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.APPROVE_CHANGE(userId),
      z.object({ message: z.string() }),
      { method: 'POST' }
    );
  }

  denyCleaningChange(userId: string) {
    return this.request(
      API_ENDPOINTS.CLEANING.DENY_CHANGE(userId),
      z.object({ message: z.string() }),
      { method: 'POST' }
    );
  }

  getAnalytics() {
    return this.request(
      API_ENDPOINTS.ANALYTICS.DASHBOARD,
      z.object({
        users: z.object({
          total: z.number(),
          tutors: z.number(),
          admins: z.number(),
          recent: z.array(z.object({
            _id: z.string(),
            firstName: z.string(),
            lastName: z.string(),
            email: z.string(),
            createdAt: z.string(),
          })),
        }),
        academics: z.object({
          totalSubmissions: z.number(),
          completedSubmissions: z.number(),
          pendingSubmissions: z.number(),
          inProgressSubmissions: z.number(),
          completionRate: z.number(),
        }),
        cleaning: z.object({
          totalDays: z.number(),
          totalRegistrations: z.number(),
          pendingAttendance: z.number(),
          presentAttendance: z.number(),
          absentAttendance: z.number(),
          attendanceRate: z.number(),
        }),
        semester: z.object({
          name: z.string(),
          submissionDeadline: z.string(),
          gradingDeadline: z.string(),
        }).nullable(),
      })
    );
  }

  getNotifications() {
    return this.request(
      API_ENDPOINTS.NOTIFICATIONS.ALL,
      z.object({
        notifications: z.array(z.object({
          _id: z.string(),
          type: z.string(),
          title: z.string(),
          message: z.string(),
          link: z.string().nullable(),
          read: z.boolean(),
          createdAt: z.string(),
        })),
        unreadCount: z.number(),
      })
    );
  }

  markNotificationsRead(notificationId?: string, markAll?: boolean) {
    return this.request(
      API_ENDPOINTS.NOTIFICATIONS.ALL,
      z.object({ success: z.boolean() }),
      {
        method: 'PATCH',
        body: JSON.stringify({ notificationId, markAll }),
      }
    );
  }

  getUserSettings() {
    return this.request(
      API_ENDPOINTS.USERS.SETTINGS,
      z.object({
        user: z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string(),
          role: z.string(),
          profileImage: z.string().nullable(),
          bio: z.string().nullable(),
        }),
      })
    );
  }

  updateUserSettings(data: { firstName?: string; lastName?: string; phone?: string; bio?: string }) {
    return this.request(
      API_ENDPOINTS.USERS.SETTINGS,
      z.object({
        user: z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string(),
          role: z.string(),
          profileImage: z.string().nullable(),
          bio: z.string().nullable(),
        }),
      }),
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  }
}

export const apiClient = new ApiClient();
