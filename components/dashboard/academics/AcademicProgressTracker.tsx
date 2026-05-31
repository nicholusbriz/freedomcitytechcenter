'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { Submission } from '@/lib/types/academics';

export default function AcademicProgressTracker() {
  const { data: submission, isLoading } = useQuery({
    queryKey: ['my-submission'],
    queryFn: () => apiClient.getMySubmission(),
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (!submission || !submission.submission) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Academic Progress</h3>
        <p className="text-slate-600">Submit your courses to track your academic progress.</p>
      </div>
    );
  }

  const { courses, overallGPA, status, takesReligion } = submission.submission;
  type CourseRow = Submission['courses'][number];
  const totalCredits = courses.reduce((sum: number, course: CourseRow) => sum + course.credits, 0);
  const gradedCourses = courses.filter((c: CourseRow) => c.grade);
  const completionPercentage = courses.length > 0
    ? Math.round((gradedCourses.length / courses.length) * 100)
    : 0;

  const statusColors: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800',
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Academic Progress</h3>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusColors[status]}`}>
          {status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* GPA Card */}
        <div className="rounded-xl bg-linear-to-br from-blue-50 to-blue-100 p-4">
          <p className="text-sm font-medium text-blue-700">Overall GPA</p>
          <p className="text-3xl font-bold text-blue-900">
            {overallGPA ? overallGPA.toFixed(2) : 'N/A'}
          </p>
          <p className="mt-1 text-xs text-blue-600">
            {gradedCourses.length} of {courses.length} courses graded
          </p>
        </div>

        {/* Credits Card */}
        <div className="rounded-xl bg-linear-to-br from-green-50 to-green-100 p-4">
          <p className="text-sm font-medium text-green-700">Total Credits</p>
          <p className="text-3xl font-bold text-green-900">{totalCredits}</p>
          <p className="mt-1 text-xs text-green-600">
            {courses.length} course{courses.length !== 1 ? 's' : ''} registered
          </p>
        </div>

        {/* Completion Card */}
        <div className="rounded-xl bg-linear-to-br from-purple-50 to-purple-100 p-4">
          <p className="text-sm font-medium text-purple-700">Grading Progress</p>
          <p className="text-3xl font-bold text-purple-900">{completionPercentage}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-purple-200">
            <div
              className="h-full bg-purple-600 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Course Progress Breakdown */}
      <div className="mt-6">
        <h4 className="mb-3 text-sm font-semibold text-slate-700">Course Progress</h4>
        <div className="space-y-3">
          {courses.slice(0, 5).map((course, index) => (
            <div key={index} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <div className="flex-1">
                <p className="font-medium text-slate-900">{course.name}</p>
                <p className="text-xs text-slate-500">{course.credits} credit{course.credits !== 1 ? 's' : ''}</p>
              </div>
              {course.grade ? (
                <span className="rounded-lg bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                  {course.grade}
                </span>
              ) : (
                <span className="rounded-lg bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
                  Pending
                </span>
              )}
            </div>
          ))}
          {courses.length > 5 && (
            <p className="text-center text-sm text-slate-500">
              +{courses.length - 5} more course{courses.length - 5 !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-6 flex items-center justify-between rounded-lg bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📖</span>
          <div>
            <p className="text-sm font-medium text-slate-900">Religion Course</p>
            <p className="text-xs text-slate-500">
              {takesReligion ? 'Taking religion course this semester' : 'Not taking religion'}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${takesReligion ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
          }`}>
          {takesReligion ? 'Yes' : 'No'}
        </span>
      </div>
    </div>
  );
}
