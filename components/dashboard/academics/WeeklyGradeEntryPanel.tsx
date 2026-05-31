'use client';

import { useState } from 'react';
import { useSubmitWeeklyGrade, useCourseWeeklyGrades } from '@/lib/hooks/useAcademics';
import { getErrorMessage } from '@/lib/api/errors';
import { GRADE_OPTIONS, getGradePoints } from '@/lib/utils/grades';
import type { Submission } from '@/lib/types/academics';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';

interface WeeklyGradeEntryStudent {
  id: string;
  firstName: string;
  lastName: string;
}

interface WeeklyGradeEntryPanelProps {
  student: WeeklyGradeEntryStudent;
  submission: Submission;
  onClose: () => void;
}

export default function WeeklyGradeEntryPanel({ student, submission, onClose }: WeeklyGradeEntryPanelProps) {
  const submitMutation = useSubmitWeeklyGrade();
  const [selectedCourseIndex, setSelectedCourseIndex] = useState<number | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [grades, setGrades] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  const { data: weeklyGradesData, isLoading: isLoadingWeeklyGrades } = useCourseWeeklyGrades(
    submission.id,
    selectedCourseIndex ?? -1
  );

  const handleSave = async () => {
    if (selectedCourseIndex === null || selectedWeek === null) {
      setMessage('Please select a course and week.');
      return;
    }

    const key = `${selectedCourseIndex}-${selectedWeek}`;
    const grade = grades[key];

    if (!grade) {
      setMessage('Please select a grade.');
      return;
    }

    setMessage('');
    try {
      await submitMutation.mutateAsync({
        submissionId: submission.id,
        courseIndex: selectedCourseIndex,
        weekNumber: selectedWeek,
        grade,
      });
      setMessage('Weekly grade saved successfully.');
      setGrades((prev) => ({ ...prev, [key]: '' }));
    } catch (err) {
      setMessage(getErrorMessage(err, 'Failed to save weekly grade'));
    }
  };

  const weeks = [1, 2, 3, 4, 5, 6, 7];

  return (
    <section className="rounded-2xl border border-primary-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Weekly Grading: {student.firstName} {student.lastName}
          </h2>
          <p className="text-sm text-slate-500">Track weekly performance (Weeks 1-7)</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close grading panel">
          ✕
        </Button>
      </div>

      {message && (
        <div className="mt-4">
          <Alert variant={message.includes('success') ? 'success' : 'error'}>{message}</Alert>
        </div>
      )}

      <div className="mt-4 space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Course</label>
            <select
              value={selectedCourseIndex ?? ''}
              onChange={(e) => setSelectedCourseIndex(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select a course</option>
              {submission.courses.map((course, index) => (
                <option key={course.id} value={index}>
                  {course.name} ({course.credits} credits)
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Week</label>
            <select
              value={selectedWeek ?? ''}
              onChange={(e) => setSelectedWeek(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              disabled={selectedCourseIndex === null}
            >
              <option value="">Select a week</option>
              {weeks.map((week) => (
                <option key={week} value={week}>
                  Week {week}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedCourseIndex !== null && selectedWeek !== null && (
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">{submission.courses[selectedCourseIndex].name}</p>
                <p className="text-xs text-slate-500">Week {selectedWeek}</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={grades[`${selectedCourseIndex}-${selectedWeek}`] ?? ''}
                  onChange={(e) =>
                    setGrades((g) => ({
                      ...g,
                      [`${selectedCourseIndex}-${selectedWeek}`]: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  aria-label={`Grade for week ${selectedWeek}`}
                >
                  <option value="">Select grade</option>
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g} ({getGradePoints(g)?.toFixed(1)} pts)
                    </option>
                  ))}
                </select>
                {grades[`${selectedCourseIndex}-${selectedWeek}`] && (
                  <span className="text-sm font-medium text-primary-700">
                    {getGradePoints(grades[`${selectedCourseIndex}-${selectedWeek}`])?.toFixed(1)} pts
                  </span>
                )}
              </div>
            </div>

            {isLoadingWeeklyGrades ? (
              <p className="mt-3 text-sm text-slate-500">Loading weekly grades...</p>
            ) : weeklyGradesData?.weeklyGrades && weeklyGradesData.weeklyGrades.length > 0 ? (
              <div className="mt-3">
                <p className="text-xs font-medium text-slate-600 mb-2">Previous grades for this course:</p>
                <div className="flex flex-wrap gap-2">
                  {weeklyGradesData.weeklyGrades.map((wg) => (
                    <span
                      key={wg.id}
                      className="inline-flex items-center rounded-full bg-white px-2 py-1 text-xs border border-slate-200"
                    >
                      W{wg.weekNumber}: {wg.grade}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={submitMutation.isPending || selectedCourseIndex === null || selectedWeek === null}
          >
            {submitMutation.isPending ? 'Saving…' : 'Save weekly grade'}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </section>
  );
}
