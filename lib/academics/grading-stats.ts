export interface GradableCourseRow {
  grade: string | null;
  credits?: number;
}

export function countGradableCourses(courses: GradableCourseRow[]) {
  const graded = courses.filter((c) => c.grade).length;
  const total = courses.length;
  return { graded, total, ungraded: Math.max(0, total - graded) };
}

export type GradingStatus = 'no-submission' | 'pending' | 'in-progress' | 'completed';

export function getGradingStatus(courses: GradableCourseRow[]): GradingStatus {
  if (courses.length === 0) return 'no-submission';

  const { graded, total, ungraded } = countGradableCourses(courses);
  if (total === 0) return 'no-submission';
  if (graded === 0) return 'pending';
  if (ungraded > 0) return 'in-progress';
  return 'completed';
}

export function formatGradingStatus(status: GradingStatus): string {
  switch (status) {
    case 'no-submission':
      return 'No submission';
    case 'pending':
      return 'Awaiting grades';
    case 'in-progress':
      return 'Partially graded';
    case 'completed':
      return 'Complete';
  }
}

export function calculateGPA(courses: GradableCourseRow[]): number {
  if (courses.length === 0) return 0;

  const gradePoints: Record<string, number> = {
    A: 4.0,
    'A-': 3.7,
    'B+': 3.3,
    B: 3.0,
    'B-': 2.7,
    'C+': 2.3,
    C: 2.0,
    'C-': 1.7,
    'D+': 1.3,
    D: 1.0,
    F: 0.0,
  };

  let totalPoints = 0;
  let totalCredits = 0;

  for (const course of courses) {
    const credits = course.credits ?? 0;
    if (course.grade && credits > 0) {
      const points = gradePoints[course.grade] || 0;
      totalPoints += points * credits;
      totalCredits += credits;
    }
  }

  return totalCredits > 0 ? totalPoints / totalCredits : 0;
}
