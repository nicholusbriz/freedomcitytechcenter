'use client';

import PageHeader from '@/components/ui/PageHeader';
import MyCoursesDisplay from '@/components/dashboard/academics/MyCoursesDisplay';
import MyCoursesGrades from '@/components/dashboard/academics/MyCoursesGrades';
import InternshipSection from '@/components/dashboard/academics/InternshipSection';
import StaffDirectory from '@/components/dashboard/users/StaffDirectory';
import UserDirectory from '@/components/dashboard/users/UserDirectory';
import AcademicProgressTracker from '@/components/dashboard/academics/AcademicProgressTracker';
import WeeklyGradesHistory from '@/components/dashboard/academics/WeeklyGradesHistory';
import CleaningDayDisplay from '@/components/dashboard/cleaning/CleaningDayDisplay';
import {
  useUserCleaning,
} from '@/lib/hooks/useCleaning';
import Link from 'next/link';
import Button from '@/components/ui/Button';

interface StudentDashboardProps {
  firstName?: string;
}

export default function StudentDashboard({ firstName }: StudentDashboardProps) {
  const { data: cleaningData } = useUserCleaning();
  const isRegistered = cleaningData?.myRegistration;
  const editsEnabled = cleaningData?.editsEnabled;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName ?? 'Student'}`}
        description="Manage your courses, cleaning schedule, connect with staff, and view classmates."
      />

      {/* Main Grid: Courses & Internship */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MyCoursesDisplay />
        <InternshipSection />
      </div>

      {/* Academic Progress */}
      <AcademicProgressTracker />

      {/* Courses & Grades */}
      <MyCoursesGrades />

      {/* Weekly Grade History */}
      <WeeklyGradesHistory />

      {/* Cleaning Day Section */}
      {isRegistered ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Your Cleaning Day</h2>
              <p className="mt-1 text-sm text-slate-500">
                {cleaningData?.myDay?.dayOfWeek}, {cleaningData?.myDay?.cleaningDate}
              </p>
            </div>
            {editsEnabled && (
              <Link href="/dashboard/cleaning-day">
                <Button variant="secondary" size="sm">
                  Edit
                </Button>
              </Link>
            )}
          </div>
          <div className="mt-4">
            <CleaningDayDisplay
              myDay={cleaningData?.myDay ?? null}
              classmates={cleaningData?.classmates ?? []}
              allDays={cleaningData?.allDays ?? []}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Cleaning Day Registration</h2>
              <p className="mt-1 text-sm text-slate-500">Register for your cleaning day assignment</p>
            </div>
            <Link href="/dashboard/cleaning-day">
              <Button variant="primary" size="sm">
                Register for Day
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Modern Two-Column Scrollable Layout */}
      <div className="space-y-6">
        {/* Courses Container */}
        <div className="flex h-[600px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="sticky top-0 z-10 border-b border-slate-100 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Users & Courses</h2>
                <p className="mt-1 text-sm text-slate-500">View all users and their enrolled courses</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <UserDirectory />
          </div>
        </div>

        {/* Cleaning Days Container */}
        <div className="flex h-[600px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="sticky top-0 z-10 border-b border-slate-100 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Users & Cleaning Days</h2>
                <p className="mt-1 text-sm text-slate-500">View cleaning day assignments and availability</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <CleaningDayDisplay
              myDay={cleaningData?.myDay ?? null}
              classmates={cleaningData?.classmates ?? []}
              allDays={cleaningData?.allDays ?? []}
            />
          </div>
        </div>
      </div>

      {/* Staff Directory */}
      <StaffDirectory />
    </div>
  );
}
