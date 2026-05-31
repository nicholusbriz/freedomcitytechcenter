'use client';

import { useMySubmission } from '@/lib/hooks/useAcademics';
import CourseSubmissionButton from './CourseSubmissionButton';
import GlobalSearch from '../users/GlobalSearch';

export default function MyCoursesDisplay() {
  const { data, isLoading } = useMySubmission();

  const semester = data?.semester;
  const submission = data?.submission;
  const canEdit = semester?.canEdit ?? false;

  if (isLoading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6">Loading…</div>;
  }

  if (!semester) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">My Courses</h2>
          <p className="mt-1 text-sm text-slate-500">
            {semester.name} · Deadline:{' '}
            {new Date(semester.submissionDeadline).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <GlobalSearch />
          {canEdit && <CourseSubmissionButton hasCourses={Boolean(submission && submission.courses.length > 0)} />}
        </div>
      </div>

      {!submission || submission.courses.length === 0 ? (
        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-center">
          <p className="text-sm text-slate-600">
            {canEdit ? 'No courses submitted yet.' : 'No courses on record.'}
          </p>
          {canEdit && (
            <div className="mt-3">
              <CourseSubmissionButton variant="secondary" hasCourses={false} />
            </div>
          )}
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {submission.courses.map((c) => (
            <li key={c.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span>{c.name}</span>
              <span className="text-slate-500">{c.credits} credits</span>
            </li>
          ))}
          {submission.takesReligion && (
            <p className="mt-3 text-sm text-slate-600">✓ Taking a Religion course</p>
          )}
        </ul>
      )}

      {!canEdit && submission && (
        <p className="mt-3 text-xs text-slate-500">Editing is disabled for this semester.</p>
      )}
    </section>
  );
}
