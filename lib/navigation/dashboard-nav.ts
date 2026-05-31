import { ROLES, hasRole } from '@/lib/auth/roles';
import type { UserRole } from '@/lib/types/user';

export interface DashboardNavItem {
  href: string;
  label: string;
  /** Required roles to see this link and access this route */
  roles?: UserRole[];
}

export const DASHBOARD_NAV: DashboardNavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/course-submission', label: 'Course Submission' },
  { href: '/dashboard/cleaning-day', label: 'Cleaning Day' },
  { href: '/dashboard/profile', label: 'Profile' },
  { href: '/dashboard/settings', label: 'Settings' },
  {
    href: '/dashboard/analytics',
    label: 'Analytics',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    href: '/dashboard/tutor',
    label: 'Tutor',
    roles: [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    href: '/dashboard/admin',
    label: 'Admin',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    href: '/dashboard/super-admin',
    label: 'Super Admin',
    roles: [ROLES.SUPER_ADMIN],
  },
];

export function getVisibleDashboardNav(role: UserRole | undefined): DashboardNavItem[] {
  return DASHBOARD_NAV.filter((item) => !item.roles || hasRole(role, item.roles));
}

export function canAccessDashboardRoute(pathname: string, role: UserRole | undefined): boolean {
  if (!pathname.startsWith('/dashboard')) return true;

  const restricted = DASHBOARD_NAV.filter((item) => item.roles);
  const matched = restricted.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (!matched?.roles) return true;
  return hasRole(role, matched.roles);
}
