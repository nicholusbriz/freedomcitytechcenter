'use client';

import { useMemo, useState } from 'react';
import { useAssignedUsers } from '@/lib/hooks/useAcademics';
import { formatGradingStatus } from '@/lib/academics/grading-stats';
import PageHeader from '@/components/ui/PageHeader';
import GradingKpiStrip from '@/components/dashboard/academics/GradingKpiStrip';
import WeeklyGradeEntryPanel from '@/components/dashboard/academics/WeeklyGradeEntryPanel';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import TutorDashboardSkeleton from '@/components/skeletons/TutorDashboardSkeleton';
import type { AssignedUser } from '@/lib/types/academics';

type TutorFilter = 'all' | 'no_submission' | 'pending' | 'partial' | 'completed';

export default function TutorDashboard() {
  const [filter, setFilter] = useState<TutorFilter>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AssignedUser | null>(null);

  const { data: allData } = useAssignedUsers('all', '');
  const { data, isLoading } = useAssignedUsers(filter, search);

  const kpis = useMemo(() => {
    const users = allData?.users ?? [];
    return {
      total: users.length,
      noSubmission: users.filter((s) => s.gradingStatus === 'no-submission').length,
      needsGrading: users.filter(
        (s) => s.gradingStatus === 'pending' || s.gradingStatus === 'in-progress'
      ).length,
      complete: users.filter((s) => s.gradingStatus === 'completed').length,
    };
  }, [allData?.users]);

  const filters: { id: TutorFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'no_submission', label: 'No submission' },
    { id: 'pending', label: 'Awaiting grades' },
    { id: 'partial', label: 'Partially graded' },
    { id: 'completed', label: 'Complete' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tutor panel"
        description="Grade assigned users and track submission progress."
      />

      {data?.semester && (
        <p className="text-sm text-slate-500">
          Active semester: <span className="font-medium text-slate-700">{data.semester.name}</span>
        </p>
      )}

      <GradingKpiStrip {...kpis} />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Assigned users</h2>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <Button
                key={f.id}
                variant={filter === f.id ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-4 max-w-sm">
          <Input
            label="Search by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="User name"
          />
        </div>

        {isLoading ? (
          <TutorDashboardSkeleton />
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Ungraded</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">GPA</th>
                  <th className="pb-2 font-medium">Religion</th>
                  <th className="pb-2 font-medium">Internship</th>
                  <th className="pb-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {(data?.users ?? []).map((user) => (
                  <tr key={user.id} className="border-b border-slate-50">
                    <td className="py-3 font-medium text-slate-900">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="py-3 text-slate-600">
                      {user.submission
                        ? `${user.ungradedCount}/${user.totalGradable}`
                        : '—'}
                    </td>
                    <td className="py-3 capitalize text-slate-600">
                      {formatGradingStatus(user.gradingStatus)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {user.submission?.overallGPA.toFixed(2) ?? '—'}
                    </td>
                    <td className="py-3 text-slate-600">{user.takesReligion ? 'Yes' : 'No'}</td>
                    <td className="py-3 text-slate-600">
                      {user.internship.isDoing ? 'Yes' : 'No'}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelected(user)}
                        disabled={!user.submission}
                      >
                        Grade
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(data?.users ?? []).length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">No assigned users found.</p>
            )}
          </div>
        )}
      </section>

      {selected?.submission && (
        <WeeklyGradeEntryPanel
          student={selected}
          submission={selected.submission}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
