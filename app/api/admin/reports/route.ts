import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { getActiveSemester } from '@/lib/academics/semester';
import { countGradableCourses, getGradingStatus } from '@/lib/academics/grading-stats';
import GradeChangeLog from '@/lib/models/GradeChangeLog';
import { calculateGPA, getEnrollmentType, getTotalCredits } from '@/lib/utils/gpaCalculator';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const activeUsers = await User.find({ role: ROLES.USER, status: 'active' });
  const semester = await getActiveSemester();

  const submissions = semester
    ? await Submission.find({ semesterId: semester._id })
    : [];

  const submissionMap = new Map(submissions.map((s) => [s.userId.toString(), s]));

  let totalGpa = 0;
  let gpaCount = 0;
  let fullTime = 0;
  let partTime = 0;
  let onInternship = 0;
  let unassignedUsers = 0;
  const atRisk: { id: string; name: string; gpa: number }[] = [];

  const pipeline = {
    noSubmission: 0,
    submittedUngraded: 0,
    partiallyGraded: 0,
    fullyGraded: 0,
  };

  for (const user of activeUsers) {
    if (!user.assignedTutorId) unassignedUsers++;
    if (user.internship?.isDoing) onInternship++;

    const submission = submissionMap.get(user._id.toString());
    const courses = submission?.courses ?? [];
    const serializedCourses = courses.map((c) => ({
      grade: c.grade,
    }));
    const status = getGradingStatus(serializedCourses);

    if (status === 'no-submission') pipeline.noSubmission++;
    else if (status === 'pending') pipeline.submittedUngraded++;
    else if (status === 'in-progress') pipeline.partiallyGraded++;
    else pipeline.fullyGraded++;

    const credits = getTotalCredits(courses);
    const gpa = submission && courses.length > 0 ? calculateGPA(courses) : null;

    if (getEnrollmentType(credits) === 'full-time') fullTime++;
    else partTime++;

    if (gpa !== null && courses.some((c) => c.grade)) {
      totalGpa += gpa;
      gpaCount++;
      if (gpa < 2.0) {
        atRisk.push({
          id: user._id.toString(),
          name: `${user.firstName} ${user.lastName}`,
          gpa,
        });
      }
    }
  }

  const total = activeUsers.length;
  const withSubmission = total - pipeline.noSubmission;
  const submissionRate = total > 0 ? Math.round((withSubmission / total) * 100) : 0;
  const gradedRate =
    withSubmission > 0 ? Math.round((pipeline.fullyGraded / withSubmission) * 100) : 0;

  const recentLogs = semester
    ? await GradeChangeLog.find({ semesterId: semester._id })
      .sort({ changedAt: -1 })
      .limit(5)
    : await GradeChangeLog.find({}).sort({ changedAt: -1 }).limit(5);

  const tutors = await User.find({ role: ROLES.TUTOR }).select('firstName lastName');
  const tutorWorkload = tutors.map((tutor) => {
    const assigned = activeUsers.filter(
      (u) => u.assignedTutorId?.toString() === tutor._id.toString()
    );
    let pendingGrades = 0;
    for (const user of assigned) {
      const submission = submissionMap.get(user._id.toString());
      if (!submission) continue;
      pendingGrades += countGradableCourses(
        submission.courses.map((c) => ({ grade: c.grade }))
      ).ungraded;
    }
    return {
      id: tutor._id.toString(),
      name: `${tutor.firstName} ${tutor.lastName}`,
      userCount: assigned.length,
      pendingGrades,
    };
  });

  return NextResponse.json({
    stats: {
      totalActiveUsers: total,
      averageGpa: gpaCount > 0 ? Math.round((totalGpa / gpaCount) * 100) / 100 : 0,
      fullTimeCount: fullTime,
      partTimeCount: partTime,
      internshipCount: onInternship,
      atRiskCount: atRisk.length,
      unassignedUsers,
      submissionRate,
      gradedRate,
    },
    pipeline,
    tutorWorkload,
    recentGradeChanges: recentLogs.map((log) => ({
      id: log._id.toString(),
      changedAt: log.changedAt.toISOString(),
      userName: log.userName,
      courseName: log.courseName,
      oldGrade: log.oldGrade,
      newGrade: log.newGrade,
      changedByName: log.changedByName,
    })),
    atRiskUsers: atRisk.sort((a, b) => a.gpa - b.gpa),
    semester: semester?.name ?? null,
  });
}
