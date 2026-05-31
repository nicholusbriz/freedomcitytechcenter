'use client';

import { useAuth } from '@/contexts/AuthContext';
import UserDashboard from '@/components/dashboard/academics/UserDashboard';

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  // All users see the UserDashboard (everyone is a student)
  return <UserDashboard firstName={user.firstName} />;
}
