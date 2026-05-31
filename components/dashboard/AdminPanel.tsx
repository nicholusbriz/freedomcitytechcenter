'use client';

import PageHeader from '@/components/ui/PageHeader';
import AdminAcademicsDashboard from '@/components/dashboard/academics/AdminAcademicsDashboard';
import UserManagement from '@/components/dashboard/users/UserManagement';
import CleaningDashboard from '@/components/dashboard/cleaning/CleaningDashboard';

interface AdminPanelProps {
  title: string;
  description: string;
  showCleaning?: boolean;
  userManagementTitle?: string;
}

export default function AdminPanel({
  title,
  description,
  showCleaning = true,
  userManagementTitle = 'User roles',
}: AdminPanelProps) {
  return (
    <div className="space-y-8">
      <PageHeader title={title} description={description} />
      <AdminAcademicsDashboard />
      {showCleaning && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Cleaning days</h2>
          <CleaningDashboard />
        </section>
      )}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">{userManagementTitle}</h2>
        <UserManagement />
      </section>
    </div>
  );
}
