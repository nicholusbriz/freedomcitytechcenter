'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/query-keys';

function invalidateCleaning(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: queryKeys.cleaning.user });
  qc.invalidateQueries({ queryKey: queryKeys.cleaning.admin });
}

export function useUserCleaning() {
  return useQuery({
    queryKey: queryKeys.cleaning.user,
    queryFn: () => apiClient.getStudentCleaningDashboard(),
  });
}

export function useRegisterCleaningDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cleaningDayId: string) => apiClient.registerCleaningDay(cleaningDayId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useRequestCleaningChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (requestedNewDayId: string) =>
      apiClient.requestCleaningDayChange(requestedNewDayId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useAdminCleaning() {
  return useQuery({
    queryKey: queryKeys.cleaning.admin,
    queryFn: () => apiClient.getAdminCleaningDashboard(),
  });
}

export function useSearchUnassignedUsers(q: string) {
  return useQuery({
    queryKey: queryKeys.cleaning.search(q),
    queryFn: () => apiClient.searchUnassignedCleaningUsers(q),
    enabled: q.trim().length >= 2,
  });
}

export function useCreateCleaningWeek() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ startDate, capacityLimit, weekLabel }: { startDate: string; capacityLimit: number; weekLabel?: string }) =>
      apiClient.createCleaningWeek(startDate, capacityLimit, weekLabel),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useAdjustCleaningCapacity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dayId, capacityLimit }: { dayId: string; capacityLimit: number }) =>
      apiClient.adjustCleaningDayCapacity(dayId, capacityLimit),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useToggleCleaningDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dayId, isOpen }: { dayId: string; isOpen: boolean }) =>
      apiClient.toggleCleaningDayOpen(dayId, isOpen),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useToggleCleaningEdits() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => apiClient.toggleCleaningEdits(enabled),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useManualAssignCleaning() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      cleaningDayId,
    }: {
      userId: string;
      cleaningDayId: string;
    }) => apiClient.manualAssignCleaning(userId, cleaningDayId),
    onSuccess: () => {
      invalidateCleaning(qc);
      qc.invalidateQueries({ queryKey: ['cleaning', 'search'] });
    },
  });
}

export function useRemoveCleaningRegistration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiClient.removeCleaningRegistration(userId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useDeleteCleaningDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dayId: string) => apiClient.deleteCleaningDay(dayId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useApproveCleaningChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiClient.approveCleaningChange(userId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useDenyCleaningChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiClient.denyCleaningChange(userId),
    onSuccess: () => invalidateCleaning(qc),
  });
}

export function useMarkCleaningAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: 'present' | 'absent' }) =>
      apiClient.markCleaningAttendance(userId, status),
    onSuccess: () => invalidateCleaning(qc),
  });
}
