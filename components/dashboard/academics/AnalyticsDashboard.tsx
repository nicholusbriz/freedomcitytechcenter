'use client';

import PageHeader from '@/components/ui/PageHeader';
import { useAnalytics } from '@/lib/hooks/useAnalytics';

type AnalyticsUser = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
};

export default function AnalyticsDashboard() {
  const { data: analytics, isLoading, error } = useAnalytics();

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Analytics" description="Loading analytics data..." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Analytics" description="Failed to load analytics" />
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          Error loading analytics data. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Analytics Dashboard"
        description="Real-time statistics and insights"
      />

      <div className="space-y-6">
        {/* User Statistics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">User Statistics</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              label="Total Users"
              value={analytics?.users.total || 0}
              icon="👨‍🎓"
              color="blue"
            />
            <StatCard
              label="Total Tutors"
              value={analytics?.users.tutors || 0}
              icon="👨‍🏫"
              color="green"
            />
            <StatCard
              label="Total Admins"
              value={analytics?.users.admins || 0}
              icon="👨‍💼"
              color="purple"
            />
          </div>
        </div>

        {/* Academic Statistics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Academic Performance</h3>
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard
              label="Total Submissions"
              value={analytics?.academics.totalSubmissions || 0}
              icon="📚"
              color="blue"
            />
            <StatCard
              label="Completed"
              value={analytics?.academics.completedSubmissions || 0}
              icon="✅"
              color="green"
            />
            <StatCard
              label="In Progress"
              value={analytics?.academics.inProgressSubmissions || 0}
              icon="🔄"
              color="yellow"
            />
            <StatCard
              label="Pending"
              value={analytics?.academics.pendingSubmissions || 0}
              icon="⏳"
              color="orange"
            />
          </div>
          {analytics?.academics.completionRate !== undefined && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Completion Rate</span>
                <span className="text-lg font-bold text-slate-900">
                  {analytics.academics.completionRate}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${analytics.academics.completionRate}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Cleaning Day Statistics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Cleaning Day Attendance</h3>
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard
              label="Total Registrations"
              value={analytics?.cleaning.totalRegistrations || 0}
              icon="🧹"
              color="blue"
            />
            <StatCard
              label="Present"
              value={analytics?.cleaning.presentAttendance || 0}
              icon="✅"
              color="green"
            />
            <StatCard
              label="Absent"
              value={analytics?.cleaning.absentAttendance || 0}
              icon="❌"
              color="red"
            />
            <StatCard
              label="Pending"
              value={analytics?.cleaning.pendingAttendance || 0}
              icon="⏳"
              color="orange"
            />
          </div>
          {analytics?.cleaning.attendanceRate !== undefined && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Attendance Rate</span>
                <span className="text-lg font-bold text-slate-900">
                  {analytics.cleaning.attendanceRate}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-green-600 transition-all duration-500"
                  style={{ width: `${analytics.cleaning.attendanceRate}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Recent Users */}
        {analytics?.users.recent && analytics.users.recent.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Recent Users</h3>
            <div className="space-y-3">
              {analytics.users.recent.map((user: AnalyticsUser) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                  <p className="text-sm text-slate-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Semester Info */}
        {analytics?.semester && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Current Semester</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500">Semester Name</p>
                <p className="font-semibold text-slate-900">{analytics.semester.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Submission Deadline</p>
                <p className="font-semibold text-slate-900">
                  {new Date(analytics.semester.submissionDeadline).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Grading Deadline</p>
                <p className="font-semibold text-slate-900">
                  {new Date(analytics.semester.gradingDeadline).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'orange' | 'red' | 'purple';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    orange: 'bg-orange-50 text-orange-700',
    red: 'bg-red-50 text-red-700',
    purple: 'bg-purple-50 text-purple-700',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-sm text-slate-600">{label}</span>
      </div>
      <p className={`text-3xl font-bold ${colorClasses[color].split(' ')[1]}`}>{value}</p>
    </div>
  );
}
