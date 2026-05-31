import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { getActiveSemester } from '@/lib/academics/semester';
import { countGradableCourses, getGradingStatus } from '@/lib/academics/grading-stats';
import { serializeSubmission } from '@/lib/academics/serialize';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const filter = searchParams.get('filter') ?? 'all';
  const search = searchParams.get('search')?.trim().toLowerCase() ?? '';

  const semester = await getActiveSemester();
  if (!semester) {
    return NextResponse.json({ students: [], semester: null });
  }

  const tutorId = auth.user._id;
  const isAdmin = auth.user.role === ROLES.ADMIN || auth.user.role === ROLES.SUPER_ADMIN;

  const userQuery: Record<string, unknown> = { role: ROLES.USER };
  if (!isAdmin) {
    userQuery.assignedTutorId = tutorId;
  }

  let users = await User.find(userQuery).select('-passwordHash').sort({ lastName: 1 });

  if (search) {
    users = users.filter(
      (s) =>
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search)
    );
  }

  const userIds = users.map((s) => s._id);
  const submissions = await Submission.find({
    userId: { $in: userIds },
    semesterId: semester._id,
  });

  const submissionMap = new Map(submissions.map((s) => [s.userId.toString(), s]));

  let result = users.map((user) => {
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
      submission: serialized,
      gradingStatus,
      courseCount: courses.length,
      gradedCount: graded,
      ungradedCount: ungraded,
      totalGradable: total,
      takesReligion: serialized?.takesReligion ?? false,
      internship: {
        isDoing: user.internship?.isDoing ?? false,
        name: user.internship?.name ?? null,
      },
      submittedAt: serialized?.submittedAt ?? null,
    };
  });

  if (filter === 'no_submission') {
    result = result.filter((s) => s.gradingStatus === 'no-submission');
  } else if (filter === 'pending') {
    result = result.filter((s) => s.gradingStatus === 'pending');
  } else if (filter === 'partial') {
    result = result.filter((s) => s.gradingStatus === 'in-progress');
  } else if (filter === 'completed') {
    result = result.filter((s) => s.gradingStatus === 'completed');
  }

  return NextResponse.json({
    semester: { id: semester._id.toString(), name: semester.name },
    users: result,
  });
}
