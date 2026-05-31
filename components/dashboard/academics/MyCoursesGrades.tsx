'use client';

import { useMySubmission } from '@/lib/hooks/useAcademics';

export default function MyCoursesGrades() {
  const { data, isLoading } = useMySubmission();
  const submission = data?.submission;

  if (isLoading) return null;

  if (!submission) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">My courses & grades</h2>
        <p className="mt-2 text-sm text-slate-500">Submit your courses above to see them here.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">My courses & grades</h2>
          <p className="mt-1 text-sm text-slate-500">GPA excludes Religion courses.</p>
        </div>
        <div className="flex gap-4 text-center">
          <div className="rounded-xl bg-primary-50 px-4 py-2">
            <p className="text-2xl font-bold text-primary-700">{submission.overallGPA.toFixed(2)}</p>
            <p className="text-xs text-primary-600">GPA</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-2">
            <p className="text-2xl font-bold text-slate-900">{submission.totalCredits}</p>
            <p className="text-xs text-slate-600">Credits</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-2">
            <p className="text-sm font-semibold capitalize text-slate-900">
              {submission.enrollmentType.replace('-', ' ')}
            </p>
            <p className="text-xs text-slate-600">Enrollment</p>
          </div>
        </div>
      </div>

      {submission.takesReligion && (
        <p className="mt-4 rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-800">
          Religion course: enrolled (not graded)
        </p>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="pb-2 font-medium">Course</th>
              <th className="pb-2 font-medium">Credits</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium">Grade</th>
              <th className="pb-2 font-medium">Points</th>
            </tr>
          </thead>
          <tbody>
            {submission.courses.map((course) => (
              <tr key={course.id} className="border-b border-slate-50">
                <td className="py-3 font-medium text-slate-900">{course.name}</td>
                <td className="py-3 text-slate-600">{course.credits}</td>
                <td className="py-3">
                  {course.grade ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                      Graded
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                      Pending
                    </span>
                  )}
                </td>
                <td className="py-3">
                  {course.grade ? (
                    <span className="font-semibold text-slate-900">{course.grade}</span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="py-3 text-slate-600">
                  {course.gradePoints !== null ? course.gradePoints.toFixed(1) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
