'use client';

import { useWeeklyGrades } from '@/lib/hooks/useAcademics';
import { useMySubmission } from '@/lib/hooks/useAcademics';

export default function WeeklyGradesHistory() {
  const { data: weeklyGradesData, isLoading: isLoadingWeekly } = useWeeklyGrades();
  const { data: submissionData } = useMySubmission();

  if (isLoadingWeekly) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6">Loading weekly grades…</div>;
  }

  const weeklyGrades = weeklyGradesData?.weeklyGrades ?? [];
  const courses = submissionData?.submission?.courses ?? [];

  if (weeklyGrades.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Weekly Grade History</h2>
        <p className="mt-2 text-sm text-slate-500">No weekly grades recorded yet.</p>
      </section>
    );
  }

  // Group grades by course
  const gradesByCourse = courses.map((course, index) => {
    const courseGrades = weeklyGrades.filter((wg) => wg.courseIndex === index);
    return {
      course,
      grades: courseGrades.sort((a, b) => a.weekNumber - b.weekNumber),
    };
  }).filter((cg) => cg.grades.length > 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Weekly Grade History</h2>
      <p className="mt-1 text-sm text-slate-500">Track your performance across 7 weeks</p>

      <div className="mt-4 space-y-4">
        {gradesByCourse.map(({ course, grades }) => (
          <div key={course.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{course.name}</p>
                <p className="text-xs text-slate-500">{course.credits} credits</p>
              </div>
              {course.currentWeekGrade && (
                <div className="text-right">
                  <p className="text-xs text-slate-500">Current (Week {course.currentWeekNumber})</p>
                  <p className="text-lg font-bold text-primary-700">{course.currentWeekGrade}</p>
                </div>
              )}
            </div>

            <div className="mt-3">
              <div className="grid grid-cols-7 gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((week) => {
                  const weekGrade = grades.find((g) => g.weekNumber === week);
                  const isCurrentWeek = course.currentWeekNumber === week;
                  return (
                    <div
                      key={week}
                      className={`text-center rounded-lg p-2 border ${weekGrade
                          ? isCurrentWeek
                            ? 'border-primary-300 bg-primary-50'
                            : 'border-slate-200 bg-slate-50'
                          : 'border-slate-100 bg-slate-50'
                        }`}
                    >
                      <p className="text-xs text-slate-500">W{week}</p>
                      {weekGrade ? (
                        <p className={`text-sm font-semibold ${isCurrentWeek ? 'text-primary-700' : 'text-slate-900'}`}>
                          {weekGrade.grade}
                        </p>
                      ) : (
                        <p className="text-sm text-slate-300">—</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg bg-amber-50 p-3">
        <p className="text-xs text-amber-800">
          <strong>Note:</strong> Only the most recent weekly grade contributes to your GPA. Previous grades are kept for tracking your progress.
        </p>
      </div>
    </section>
  );
}
