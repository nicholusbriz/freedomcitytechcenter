'use client';

import { useState } from 'react';
import {
  useMySubmission,
  useSubmitCourses,
} from '@/lib/hooks/useAcademics';
import { getErrorMessage } from '@/lib/api/errors';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';

interface CourseRow {
  name: string;
  credits: string;
}

export default function CourseSubmissionForm() {
  const { data, isLoading } = useMySubmission();
  const submitMutation = useSubmitCourses();
  const [courses, setCourses] = useState<CourseRow[]>([{ name: '', credits: '3' }]);
  const [takesReligion, setTakesReligion] = useState(false);
  const [message, setMessage] = useState('');
  const [loadedSubmissionId, setLoadedSubmissionId] = useState<string | null>(null);

  const semester = data?.semester;
  const submission = data?.submission;
  const canEdit = semester?.canEdit ?? false;
  const readOnly = !canEdit || !semester;

  if (submission && canEdit && submission.id !== loadedSubmissionId) {
    setLoadedSubmissionId(submission.id);
    setCourses(
      submission.courses.length > 0
        ? submission.courses.map((c) => ({ name: c.name, credits: String(c.credits) }))
        : [{ name: '', credits: '3' }]
    );
    setTakesReligion(submission.takesReligion);
  }

  const handleAddCourse = () => {
    setCourses((prev) => [...prev, { name: '', credits: '3' }]);
  };

  const handleRemoveCourse = (index: number) => {
    setCourses((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const parsed = courses
      .map((c) => ({ name: c.name.trim(), credits: parseFloat(c.credits) }))
      .filter((c) => c.name);

    if (parsed.length === 0) {
      setMessage('Add at least one course.');
      return;
    }

    try {
      await submitMutation.mutateAsync({ courses: parsed, takesReligion });
      setMessage('Courses saved successfully.');
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to save courses'));
    }
  };

  if (isLoading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6">Loading…</div>;
  }


  if (readOnly && submission) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">My courses (read-only)</h2>
        <p className="mt-1 text-sm text-slate-500">Editing is disabled for this semester.</p>
        <ul className="mt-4 space-y-2">
          {submission.courses.map((c) => (
            <li key={c.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span>{c.name}</span>
              <span className="text-slate-500">{c.credits} credits</span>
            </li>
          ))}
        </ul>
        {submission.takesReligion && (
          <p className="mt-3 text-sm text-slate-600">✓ Taking a Religion course (not graded)</p>
        )}
      </section>
    );
  }

  if (readOnly) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-500">Course editing is currently disabled.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Submit courses</h2>
      <p className="mt-1 text-sm text-slate-500">
        {semester.name} · Submit by{' '}
        {new Date(semester.submissionDeadline).toLocaleDateString()}
      </p>

      {message && (
        <div className="mt-4">
          <Alert variant={message.includes('success') ? 'success' : 'error'}>{message}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {courses.map((course, index) => (
          <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Course name"
                value={course.name}
                onChange={(e) => {
                  const next = [...courses];
                  next[index] = { ...next[index], name: e.target.value };
                  setCourses(next);
                }}
                placeholder="e.g. Web Development"
              />
            </div>
            <div className="w-28">
              <Input
                label="Credits"
                type="number"
                min="0.5"
                step="0.5"
                value={course.credits}
                onChange={(e) => {
                  const next = [...courses];
                  next[index] = { ...next[index], credits: e.target.value };
                  setCourses(next);
                }}
              />
            </div>
            {courses.length > 1 && (
              <Button type="button" variant="ghost" onClick={() => handleRemoveCourse(index)}>
                Remove
              </Button>
            )}
          </div>
        ))}

        <Button type="button" variant="secondary" onClick={handleAddCourse}>
          + Add course
        </Button>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={takesReligion}
            onChange={(e) => setTakesReligion(e.target.checked)}
            className="rounded border-slate-300 text-primary-600"
          />
          I am taking a Religion course (not graded, not included in GPA)
        </label>

        <Button type="submit" disabled={submitMutation.isPending}>
          {submitMutation.isPending ? 'Saving…' : 'Save courses'}
        </Button>
      </form>
    </section>
  );
}
