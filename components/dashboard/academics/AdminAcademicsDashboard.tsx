'use client';

import { useMemo, useState } from 'react';
import {
  useAdminUsers,
  useBulkAssignTutor,
  useGradeLogs,
  useReports,
  useTutors,
} from '@/lib/hooks/useAcademics';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';
import { getErrorMessage } from '@/lib/api/errors';
import { formatGradingStatus } from '@/lib/academics/grading-stats';
import type { AdminUser } from '@/lib/types/academics';
import GradingOverviewPanel from '@/components/dashboard/academics/GradingOverviewPanel';
import WeeklyGradeEntryPanel from '@/components/dashboard/academics/WeeklyGradeEntryPanel';

type Tab = 'grading' | 'reports' | 'users' | 'tutors' | 'audit';

export default function AdminAcademicsDashboard() {
  const [tab, setTab] = useState<Tab>('grading');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'grading', label: 'Grading' },
    { id: 'reports', label: 'Reports' },
    { id: 'users', label: 'Users' },
    { id: 'tutors', label: 'Tutor assignment' },
    { id: 'audit', label: 'Audit log' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${tab === t.id
              ? 'bg-primary-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'grading' && <GradingOverviewPanel />}
      {tab === 'reports' && <ReportsPanel />}
      {tab === 'users' && <UserManagement />}
      {tab === 'tutors' && <TutorAssignment />}
      {tab === 'audit' && <AuditLogViewer />}
    </div>
  );
}

function ReportsPanel() {
  const { data, isLoading } = useReports();
  if (isLoading) return <p className="text-sm text-slate-500">Loading reports…</p>;
  if (!data) return null;

  const { stats, atRiskUsers } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Active users', value: stats.totalActiveUsers },
          { label: 'Average GPA', value: stats.averageGpa.toFixed(2) },
          { label: 'Submission rate', value: `${stats.submissionRate}%` },
          { label: 'Fully graded', value: `${stats.gradedRate}%` },
          { label: 'Unassigned users', value: stats.unassignedUsers },
          { label: 'At-risk (GPA < 2.0)', value: stats.atRiskCount },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-2xl font-bold text-slate-900">{item.value}</p>
            <p className="text-sm text-slate-500">{item.label}</p>
          </div>
        ))}
      </div>

      {atRiskUsers.length > 0 && (
        <section className="rounded-2xl border border-red-100 bg-red-50/50 p-6">
          <h3 className="font-semibold text-red-900">At-risk users</h3>
          <ul className="mt-3 space-y-1 text-sm text-red-800">
            {atRiskUsers.map((s) => (
              <li key={s.id}>
                {s.name} — GPA {s.gpa.toFixed(2)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function UserManagement() {
  const [status] = useState('active');
  const [gradingUser, setGradingUser] = useState<AdminUser | null>(null);
  const [enrollment, setEnrollment] = useState('');
  const [internship, setInternship] = useState('');
  const [gpaMin, setGpaMin] = useState('0');
  const [gpaMax, setGpaMax] = useState('4');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set('status', status);
    if (enrollment) p.set('enrollment', enrollment);
    if (internship) p.set('internship', internship);
    p.set('gpaMin', gpaMin);
    p.set('gpaMax', gpaMax);
    if (search) p.set('search', search);
    return p.toString();
  }, [status, enrollment, internship, gpaMin, gpaMax, search]);

  const { data, isLoading } = useAdminUsers(queryString);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const exportCsv = () => {
    const rows = data?.users ?? [];
    const csv = [
      ['Name', 'Email', 'Status', 'Credits', 'GPA', 'Enrollment', 'Internship'].join(','),
      ...rows.map((s: AdminUser) =>
        [
          `"${s.firstName} ${s.lastName}"`,
          s.email,
          s.status,
          s.credits,
          s.gpa,
          s.enrollmentType,
          s.internship.isDoing ? 'Yes' : 'No',
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <select
            value={enrollment}
            onChange={(e) => setEnrollment(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">All enrollment</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
          </select>
          <select
            value={internship}
            onChange={(e) => setInternship(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">All internship</option>
            <option value="yes">Internship yes</option>
            <option value="no">Internship no</option>
          </select>
          <Input label="GPA min" type="number" value={gpaMin} onChange={(e) => setGpaMin(e.target.value)} className="w-24" />
          <Input label="GPA max" type="number" value={gpaMax} onChange={(e) => setGpaMax(e.target.value)} className="w-24" />
          <Input label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or email" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-500">Loading…</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2" />
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Email</th>
                  <th className="pb-2 font-medium">Grading</th>
                  <th className="pb-2 font-medium">Ungraded</th>
                  <th className="pb-2 font-medium">Credits</th>
                  <th className="pb-2 font-medium">GPA</th>
                  <th className="pb-2 font-medium">Tutor</th>
                  <th className="pb-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {(data?.users ?? []).map((s: AdminUser) => (
                  <tr key={s.id} className="border-b border-slate-50">
                    <td className="py-2">
                      <input
                        type="checkbox"
                        checked={selected.includes(s.id)}
                        onChange={() => toggleSelect(s.id)}
                      />
                    </td>
                    <td className="py-2 font-medium">{s.firstName} {s.lastName}</td>
                    <td className="py-2 text-slate-600">{s.email}</td>
                    <td className="py-2">{formatGradingStatus(s.gradingStatus)}</td>
                    <td className="py-2">
                      {s.submission ? `${s.ungradedCount}/${s.totalGradable}` : '—'}
                    </td>
                    <td className="py-2">{s.credits}</td>
                    <td className="py-2">{s.gpa.toFixed(2)}</td>
                    <td className="py-2 text-slate-600">{s.assignedTutorName ?? '—'}</td>
                    <td className="py-2 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!s.submission}
                        onClick={() => setGradingUser(s)}
                      >
                        Grade
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {gradingUser?.submission && (
        <WeeklyGradeEntryPanel
          student={gradingUser}
          submission={gradingUser.submission}
          onClose={() => setGradingUser(null)}
        />
      )}
    </div>
  );
}

function TutorAssignment() {
  const { data: usersData } = useAdminUsers('status=active');
  const { data: tutorsData } = useTutors();
  const { data: reportsData } = useReports();
  const assignMutation = useBulkAssignTutor();
  const [tutorId, setTutorId] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const handleAssign = async () => {
    setMessage('');
    try {
      await assignMutation.mutateAsync({ tutorId, userIds: selected });
      setMessage('Users assigned successfully.');
      setSelected([]);
    } catch (err) {
      setMessage(getErrorMessage(err, 'Assignment failed'));
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900">Tutor workload</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[400px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2 font-medium">Tutor</th>
                <th className="pb-2 font-medium">Students</th>
                <th className="pb-2 font-medium">Pending grades</th>
              </tr>
            </thead>
            <tbody>
              {(reportsData?.tutorWorkload ?? []).map((t) => (
                <tr key={t.id} className="border-b border-slate-50">
                  <td className="py-2 font-medium">{t.name}</td>
                  <td className="py-2">{t.userCount}</td>
                  <td className="py-2">{t.pendingGrades}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900">Assign students to tutor</h3>
        {message && (
          <div className="mt-3">
            <Alert variant="success">{message}</Alert>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <select
            value={tutorId}
            onChange={(e) => setTutorId(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">Select tutor</option>
            {(tutorsData?.tutors ?? []).map((t) => (
              <option key={t.id ?? t._id} value={t.id ?? t._id}>
                {t.firstName} {t.lastName}
              </option>
            ))}
          </select>
          <Button
            disabled={!tutorId || selected.length === 0 || assignMutation.isPending}
            onClick={handleAssign}
          >
            Assign selected ({selected.length})
          </Button>
        </div>
        <ul className="mt-4 max-h-80 space-y-1 overflow-y-auto">
          {(usersData?.users ?? []).map((s: AdminUser) => (
            <li key={s.id}>
              <label className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selected.includes(s.id)}
                  onChange={() =>
                    setSelected((prev) =>
                      prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                    )
                  }
                />
                {s.firstName} {s.lastName}
                <span className="text-slate-400">→ {s.assignedTutorName ?? 'Unassigned'}</span>
                {s.ungradedCount > 0 && (
                  <span className="text-amber-600">({s.ungradedCount} ungraded)</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function AuditLogViewer() {
  const { data, isLoading } = useGradeLogs('');

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900">Grade change audit log</h3>
      {isLoading ? (
        <p className="mt-4 text-sm text-slate-500">Loading…</p>
      ) : (
        <AuditTable logs={data?.logs ?? []} />
      )}
    </section>
  );
}

function AuditTable({ logs }: { logs: { id: string; changedAt: string; userName: string; courseName: string; oldGrade: string | null; newGrade: string; changedByName: string; changedByRole: string }[] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="pb-2 font-medium">Date</th>
            <th className="pb-2 font-medium">Student</th>
            <th className="pb-2 font-medium">Course</th>
            <th className="pb-2 font-medium">Old</th>
            <th className="pb-2 font-medium">New</th>
            <th className="pb-2 font-medium">Changed by</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b border-slate-50">
              <td className="py-2">{new Date(log.changedAt).toLocaleString()}</td>
              <td className="py-2">{log.userName}</td>
              <td className="py-2">{log.courseName}</td>
              <td className="py-2">{log.oldGrade ?? '—'}</td>
              <td className="py-2 font-medium">{log.newGrade}</td>
              <td className="py-2">
                {log.changedByName} ({log.changedByRole})
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {logs.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">No grade changes recorded yet.</p>
      )}
    </div>
  );
}
