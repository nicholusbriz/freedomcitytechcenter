'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/query-keys';

export function useMySubmission() {
  return useQuery({
    queryKey: queryKeys.user.submission,
    queryFn: () => apiClient.getMySubmission(),
  });
}

export function useSubmitCourses() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiClient.submitCourses.bind(apiClient),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.submission });
      qc.invalidateQueries({ queryKey: ['directory'] });
    },
  });
}

export function useUpdateInternship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiClient.updateInternship.bind(apiClient),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.auth.me }),
  });
}

export function useUserDirectory(search: string) {
  return useQuery({
    queryKey: queryKeys.directory(search),
    queryFn: () => apiClient.searchDirectory(search),
    enabled: true,
  });
}

export function useAssignedUsers(filter: string, search: string) {
  return useQuery({
    queryKey: queryKeys.tutor.users(filter, search),
    queryFn: () => apiClient.getAssignedUsers(filter, search),
  });
}

export function useAdminUsers(filters: string) {
  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () => apiClient.getAdminUsers(filters),
  });
}

export function useBulkAssignTutor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiClient.bulkAssignTutor.bind(apiClient),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}

export function useGradeLogs(filters: string) {
  return useQuery({
    queryKey: queryKeys.admin.gradeLogs(filters),
    queryFn: () => apiClient.getGradeLogs(filters),
  });
}

export function useReports() {
  return useQuery({
    queryKey: queryKeys.admin.reports,
    queryFn: () => apiClient.getReports(),
  });
}

export function useTutors() {
  return useQuery({
    queryKey: ['tutors'],
    queryFn: () => apiClient.getTutors(),
  });
}

export function useStaff() {
  return useQuery({
    queryKey: ['staff'],
    queryFn: () => apiClient.getStaff(),
  });
}

export function useWeeklyGrades() {
  return useQuery({
    queryKey: ['student', 'weekly-grades'],
    queryFn: () => apiClient.getWeeklyGrades(),
  });
}

export function useCourseWeeklyGrades(submissionId: string, courseIndex: number) {
  return useQuery({
    queryKey: ['tutor', 'weekly-grades', submissionId, courseIndex],
    queryFn: () => apiClient.getCourseWeeklyGrades(submissionId, courseIndex),
    enabled: !!submissionId && courseIndex !== undefined,
  });
}

export function useSubmitWeeklyGrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiClient.submitWeeklyGrade.bind(apiClient),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student', 'weekly-grades'] });
      qc.invalidateQueries({ queryKey: ['tutor', 'weekly-grades'] });
      qc.invalidateQueries({ queryKey: ['tutor', 'users'] });
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      qc.invalidateQueries({ queryKey: queryKeys.user.submission });
    },
  });
}
