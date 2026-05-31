import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { serializeUser } from '@/lib/auth/serialize-user';
import Semester from '@/lib/models/Semester';
import { countGradableCourses, getGradingStatus } from '@/lib/academics/grading-stats';
import { serializeSubmission } from '@/lib/academics/serialize';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const queryString = searchParams.toString();

  // Get all active semesters
  const activeSemesters = await Semester.find({ isActive: true });
  const semesterIds = activeSemesters.map((s) => s._id);

  const users = await User.find({ role: ROLES.USER }).select('-passwordHash').sort({ createdAt: -1 });

  // Fetch submissions from all active semesters
  const submissions = await Submission.find({
    userId: { $in: users.map((u) => u._id) },
    semesterId: { $in: semesterIds },
  });

  const submissionMap = new Map(submissions.map((s) => [s.userId.toString(), s]));

  const result = users.map((user) => {
    const submission = submissionMap.get(user._id.toString());
    const serialized = submission ? serializeSubmission(submission) : null;
    const courses = serialized?.courses ?? [];
    const { graded, total, ungraded } = countGradableCourses(courses);
    const gradingStatus = getGradingStatus(courses);

    return {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      status: user.status,
      credits: serialized?.totalCredits ?? 0,
      gpa: serialized?.overallGPA ?? 0,
      enrollmentType: serialized?.enrollmentType ?? 'full-time',
      internship: {
        isDoing: user.internship?.isDoing ?? false,
        name: user.internship?.name ?? null,
      },
      assignedTutorId: user.assignedTutorId?.toString() ?? null,
      assignedTutorName: null, // Would need to populate if needed
      submissionId: submission?._id.toString() ?? null,
      submission: serialized,
      gradingStatus,
      gradedCount: graded,
      ungradedCount: ungraded,
      totalGradable: total,
      takesReligion: serialized?.takesReligion ?? false,
    };
  });

  return NextResponse.json({
    users: result,
    semester: activeSemesters.length > 0 ? activeSemesters[0].name : null,
  });
}
