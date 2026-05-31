'use client';

import Link from 'next/link';
import { useUserProfile } from '@/lib/hooks/useUsers';
import PageHeader from '@/components/ui/PageHeader';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ProfileSkeleton from '@/components/skeletons/ProfileSkeleton';

interface ProfileUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role?: string;
  bio?: string | null;
  courses?: Array<{
    name: string;
    code?: string;
    credits?: number;
    grade?: string;
    gradePoints?: number;
  }>;
  cleaningDay?: { dayOfWeek: string; cleaningDate: string };
  internship?: {
    isDoing: boolean;
    name?: string | null;
    company?: string | null;
    role?: string | null;
  };
  takesReligion?: boolean;
  assignedTutor?: { firstName: string; lastName: string; email: string };
}

interface UserProfileProps {
  userId?: string;
  showBackLink?: boolean;
}

export default function UserProfile({ userId, showBackLink }: UserProfileProps) {
  const { data, isLoading, error } = useUserProfile(userId);

  if (isLoading) {
    return (
      <div>
        <PageHeader title="User profile" description="Loading profile…" />
        <ProfileSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="User profile" description="View user information" />
        <Alert variant="error">Failed to load profile</Alert>
        {showBackLink && (
          <Link href="/dashboard" className="mt-4 inline-block">
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
        )}
      </div>
    );
  }

  if (!data?.user) {
    return (
      <div>
        <PageHeader title="User profile" description="View user information" />
        <Alert variant="error">Profile not found</Alert>
        {showBackLink && (
          <Link href="/dashboard" className="mt-4 inline-block">
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
        )}
      </div>
    );
  }

  const { user: rawUser } = data;
  const user = rawUser as ProfileUser;
  const submission = 'submission' in data ? data.submission : null;
  const submissionCourses = submission?.courses ?? user.courses ?? [];

  return (
    <div>
      <PageHeader
        title="User profile"
        description={
          userId
            ? 'View user information and academic progress.'
            : 'Your profile information.'
        }
      />

      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Basic information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-semibold text-blue-700"
                aria-hidden
              >
                {user.firstName[0]?.toUpperCase()}
                {user.lastName[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-xl font-semibold text-slate-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-sm text-slate-600">{user.email}</p>
                {user.phone && <p className="text-sm text-slate-600">{user.phone}</p>}
                {user.role && (
                  <p className="text-sm capitalize text-slate-500">
                    {user.role.replace('_', ' ')}
                  </p>
                )}
              </div>
            </div>
            {user.bio && (
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700">Bio</p>
                <p className="mt-1 text-sm text-slate-600">{user.bio}</p>
              </div>
            )}
          </div>
        </div>

        {submissionCourses.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Courses</h3>
            <div className="space-y-2">
              {submissionCourses.map((course: { name: string; code?: string; credits?: number; grade?: string; gradePoints?: number }, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{course.name}</p>
                    <p className="text-sm text-slate-600">
                      {course.code ?? `${course.credits ?? ''} credits`}
                    </p>
                  </div>
                  {course.grade && (
                    <div className="text-right">
                      <p className="text-sm font-semibold text-primary-700">{course.grade}</p>
                      {course.gradePoints != null && (
                        <p className="text-xs text-slate-500">
                          {course.gradePoints.toFixed(1)} pts
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {user.cleaningDay && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Cleaning day</h3>
            <div className="rounded-lg bg-green-50 px-4 py-3">
              <p className="font-medium text-green-900">
                {user.cleaningDay.dayOfWeek} — {user.cleaningDay.cleaningDate}
              </p>
            </div>
          </div>
        )}

        {user.internship && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Internship</h3>
            {user.internship.isDoing ? (
              <div className="space-y-2 text-sm text-slate-600">
                {user.internship.name && <p>{user.internship.name}</p>}
                {user.internship.company && <p>{user.internship.company}</p>}
                {user.internship.role && <p>{user.internship.role}</p>}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Not doing an internship</p>
            )}
          </div>
        )}

        {user.takesReligion !== undefined && (
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4 shadow-sm">
            <p className="text-sm font-medium text-violet-800">
              {user.takesReligion
                ? 'Enrolled in religion courses.'
                : 'Not enrolled in religion courses.'}
            </p>
          </div>
        )}

        {user.assignedTutor && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Assigned tutor</h3>
            <p className="font-medium text-slate-900">
              {user.assignedTutor.firstName} {user.assignedTutor.lastName}
            </p>
            <p className="text-sm text-slate-600">{user.assignedTutor.email}</p>
          </div>
        )}

        {showBackLink && (
          <Link href="/dashboard">
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
