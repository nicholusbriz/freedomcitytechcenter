export interface GradableCourse {
  gradePoints: number | null;
  currentWeekGradePoints?: number | null;
}

export function calculateGPA(courses: GradableCourse[]): number {
  const gradableCourses = courses.filter((c) => {
    // Use currentWeekGradePoints if available (most recent weekly grade), otherwise fall back to gradePoints
    return (c.currentWeekGradePoints ?? c.gradePoints) !== null;
  });

  if (gradableCourses.length === 0) return 0;

  const totalPoints = gradableCourses.reduce((sum, c) => {
    const points = c.currentWeekGradePoints ?? c.gradePoints;
    return sum + (points ?? 0);
  }, 0);
  const gpa = totalPoints / gradableCourses.length;

  return Math.round(gpa * 100) / 100;
}

export function getTotalCredits(courses: { credits: number }[]): number {
  return courses.reduce((sum, c) => sum + c.credits, 0);
}

export function getEnrollmentType(totalCredits: number): 'full-time' | 'part-time' {
  return totalCredits >= 6 ? 'full-time' : 'part-time';
}
