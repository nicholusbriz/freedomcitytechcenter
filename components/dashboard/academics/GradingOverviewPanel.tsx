'use client';

import { useReports } from '@/lib/hooks/useAcademics';

export default function GradingOverviewPanel() {
  const { data, isLoading } = useReports();

  if (isLoading) return <p className="text-sm text-slate-500">Loading grading overview…</p>;
  if (!data) return null;

  const { pipeline, stats, tutorWorkload, recentGradeChanges, semester } = data;

  const pipelineItems = [
    {
      label: 'No submission',
      count: pipeline.noSubmission,
      description: 'Have not submitted courses this semester',
      color: 'border-amber-200 bg-amber-50',
    },
    {
      label: 'Awaiting grades',
      count: pipeline.submittedUngraded,
      description: 'Submitted but no grades yet',
      color: 'border-primary-200 bg-primary-50',
    },
    {
      label: 'Partially graded',
      count: pipeline.partiallyGraded,
      description: 'Some courses still need grades',
      color: 'border-violet-200 bg-violet-50',
    },
    {
      label: 'Fully graded',
      count: pipeline.fullyGraded,
      description: 'All courses graded',
      color: 'border-green-200 bg-green-50',
    },
  ];

  return (
    <div className="space-y-6">
      {semester && (
        <p className="text-sm text-slate-600">
          Active semester: <span className="font-semibold text-slate-900">{semester}</span>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Submission rate" value={`${stats.submissionRate}%`} />
        <StatCard label="Fully graded rate" value={`${stats.gradedRate}%`} />
        <StatCard label="Unassigned users" value={String(stats.unassignedUsers)} />
      </div>

      <section>
        <h3 className="font-semibold text-slate-900">Grading pipeline</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {pipelineItems.map((item) => (
            <div key={item.label} className={`rounded-2xl border p-4 ${item.color}`}>
              <p className="text-2xl font-bold text-slate-900">{item.count}</p>
              <p className="mt-1 text-sm font-medium text-slate-800">{item.label}</p>
              <p className="mt-1 text-xs text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900">Tutor workload</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2 font-medium">Tutor</th>
                <th className="pb-2 font-medium">Users</th>
                <th className="pb-2 font-medium">Pending grades</th>
              </tr>
            </thead>
            <tbody>
              {tutorWorkload.map((t) => (
                <tr key={t.id} className="border-b border-slate-50">
                  <td className="py-2 font-medium text-slate-900">{t.name}</td>
                  <td className="py-2">{t.userCount}</td>
                  <td className="py-2">{t.pendingGrades}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {tutorWorkload.length === 0 && (
            <p className="py-4 text-center text-sm text-slate-500">No tutors configured yet.</p>
          )}
        </div>
      </section>

      {recentGradeChanges.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-slate-900">Recent grade changes</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {recentGradeChanges.map((log) => (
              <li key={log.id} className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="font-medium">{log.userName}</span> — {log.courseName}:{' '}
                {log.oldGrade ?? '—'} → <span className="font-semibold">{log.newGrade}</span> by{' '}
                {log.changedByName}
                <span className="ml-2 text-xs text-slate-400">
                  {new Date(log.changedAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
