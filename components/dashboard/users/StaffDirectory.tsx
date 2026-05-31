'use client';

import { useStaff } from '@/lib/hooks/useAcademics';
import StaffDirectorySkeleton from '@/components/skeletons/StaffDirectorySkeleton';

export default function StaffDirectory() {
  const { data, isLoading } = useStaff();

  if (isLoading) {
    return <StaffDirectorySkeleton />;
  }

  if (!data || data.staff.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Staff Directory</h2>
        <p className="mt-1 text-sm text-slate-500">No staff members available.</p>
      </section>
    );
  }

  const admins = data.staff.filter((s) => s.role === 'admin' || s.role === 'super_admin');
  const tutors = data.staff.filter((s) => s.role === 'tutor');

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Staff Directory</h2>
      <p className="mt-1 text-sm text-slate-500">Connect with administrators and tutors.</p>

      <div className="mt-6 space-y-6">
        {admins.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Administrators
            </h3>
            <div className="space-y-3">
              {admins.map((staff) => (
                <StaffCard key={staff.id} staff={staff} />
              ))}
            </div>
          </div>
        )}

        {tutors.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Tutors
            </h3>
            <div className="space-y-3">
              {tutors.map((staff) => (
                <StaffCard key={staff.id} staff={staff} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function StaffCard({
  staff,
}: {
  staff: { firstName: string; lastName: string; email: string; role: string; bio?: string | null };
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl bg-slate-50 p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold">
        {staff.firstName[0]}{staff.lastName[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-slate-900">
            {staff.firstName} {staff.lastName}
          </p>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
            {staff.role.replace('_', ' ')}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-slate-600">{staff.email}</p>
        {staff.bio && <p className="mt-1 text-sm text-slate-500">{staff.bio}</p>}
      </div>
    </div>
  );
}
