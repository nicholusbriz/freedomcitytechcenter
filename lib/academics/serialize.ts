import type { ISubmission } from '@/lib/models/Submission';
import type { ISemester } from '@/lib/models/Semester';
import { calculateGPA, getEnrollmentType, getTotalCredits } from '@/lib/utils/gpaCalculator';

export function serializeSemester(semester: ISemester) {
  return {
    id: semester._id.toString(),
    name: semester.name,
    isActive: semester.isActive,
    submissionDeadline: semester.submissionDeadline.toISOString(),
    gradingDeadline: semester.gradingDeadline.toISOString(),
    canEdit: semester.canEdit,
    createdAt: semester.createdAt.toISOString(),
  };
}

export function serializeSubmission(submission: ISubmission) {
  const totalCredits = getTotalCredits(submission.courses);
  const enrollmentType = getEnrollmentType(totalCredits);
  const gpa = submission.overallGPA ?? calculateGPA(submission.courses);

  return {
    id: submission._id.toString(),
    userId: submission.userId.toString(),
    semesterId: submission.semesterId.toString(),
    courses: submission.courses.map((course) => ({
      id: course._id?.toString() ?? '',
      name: course.name,
      credits: course.credits,
      grade: course.grade,
      gradePoints: course.gradePoints,
      currentWeekGrade: course.currentWeekGrade,
      currentWeekGradePoints: course.currentWeekGradePoints,
      currentWeekNumber: course.currentWeekNumber,
      lastUpdatedAt: course.lastUpdatedAt?.toISOString() ?? null,
    })),
    takesReligion: submission.takesReligion,
    submittedAt: submission.submittedAt.toISOString(),
    lastEditedAt: submission.lastEditedAt.toISOString(),
    overallGPA: gpa,
    totalCredits,
    enrollmentType,
    status: submission.status,
  };
}

export function recalculateSubmissionMetrics(submission: ISubmission) {
  submission.overallGPA = calculateGPA(submission.courses);

  const courses = submission.courses;
  const allGraded = courses.length > 0 && courses.every((c) => c.grade !== null);

  if (courses.length === 0) {
    submission.status = 'pending';
  } else if (allGraded) {
    submission.status = 'completed';
  } else {
    submission.status = 'in-progress';
  }
}
