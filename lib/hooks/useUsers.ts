'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/query-keys';

export function useAllUsers(enabled = false) {
  return useQuery({
    queryKey: queryKeys.admin.all,
    queryFn: () => apiClient.getAllUsers(),
    enabled,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiClient.updateUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiClient.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
  });
}

export function useUserSettings() {
  return useQuery({
    queryKey: ['user-settings'],
    queryFn: () => apiClient.getUserSettings(),
  });
}

export function useUpdateUserSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { firstName?: string; lastName?: string; phone?: string; bio?: string }) =>
      apiClient.updateUserSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
  });
}

export function useUserProfile(userId?: string) {
  return useQuery({
    queryKey: userId ? ['user', 'profile', userId] : ['user', 'profile', 'me'],
    queryFn: () =>
      userId ? apiClient.getStudentProfile(userId) : apiClient.getCurrentUserProfile(),
    enabled: userId ? !!userId : true,
  });
}

export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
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
    }) => apiClient.updateStudentProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
  });
}
