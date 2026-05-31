'use client';

import AdminPanel from '@/components/dashboard/AdminPanel';

export default function SuperAdminPage() {
  return (
    <AdminPanel
      title="Super admin"
      description="System-wide administration, academics, and user management."
      showCleaning={false}
      userManagementTitle="Admin promotion & user management"
    />
  );
}
