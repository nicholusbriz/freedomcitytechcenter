import type { UserRole } from '@/lib/types/user';

export const ROLES = {
  USER: 'user',
  TUTOR: 'tutor',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
} as const;

export function hasRole(userRole: UserRole | undefined, allowed: UserRole[]): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole);
}

export function isAdminRole(role: UserRole | undefined): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
}

export function isTutorRole(role: UserRole | undefined): boolean {
  return hasRole(role, [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN]);
}

export function isSuperAdminRole(role: UserRole | undefined): boolean {
  return role === ROLES.SUPER_ADMIN;
}
