'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { useCurrentUser, useLogout } from '@/lib/hooks/useAuth';
import { isAdminRole, isSuperAdminRole, isTutorRole, ROLES } from '@/lib/auth/roles';
import type { User } from '@/lib/types/user';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFetching: boolean;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isTutor: boolean;
  isUser: boolean;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading, isFetching } = useCurrentUser();
  const logoutMutation = useLogout();
  const role = user?.role;

  const value = useMemo<AuthContextType>(
    () => ({
      user: user ?? null,
      loading: isLoading,
      isFetching,
      logout: () => logoutMutation.mutateAsync(),
      isAdmin: isAdminRole(role),
      isTutor: isTutorRole(role),
      isUser: role === ROLES.USER,
      isSuperAdmin: isSuperAdminRole(role),
    }),
    [user, isLoading, isFetching, role, logoutMutation]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
