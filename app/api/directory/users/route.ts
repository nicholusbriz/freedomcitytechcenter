import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { getActiveSemester } from '@/lib/academics/semester';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';
import { ROLES } from '@/lib/auth/roles';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const searchQuery = searchParams.get('search')?.trim().toLowerCase() ?? '';

  const semester = await getActiveSemester();

  const isAdmin = auth.user.role === ROLES.ADMIN || auth.user.role === ROLES.SUPER_ADMIN;
  const userQuery: Record<string, unknown> = { role: ROLES.USER };

  // Tutors can only see their assigned users
  if (!isAdmin && auth.user.role === ROLES.TUTOR) {
    userQuery.assignedTutorId = auth.user._id;
  }

  const users = await User.find(userQuery)
    .select('firstName lastName email internship takesReligion courses')
    .sort({ lastName: 1 });

  let submissions: Awaited<ReturnType<typeof Submission.find>> = [];
  if (semester) {
    submissions = await Submission.find({ semesterId: semester._id });
  }

  const submissionMap = new Map(submissions.map((s) => [s.userId.toString(), s]));

  const results = users
    .map((user) => {
      const submission = submissionMap.get(user._id.toString());
      const courses = user.courses?.map((c: { name: string; code: string }) => c.name) ?? [];

      return {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        courses,
        takesReligion: user.takesReligion ?? false,
        internship: {
          isDoing: user.internship?.isDoing ?? false,
          name: user.internship?.name ?? null,
        },
      };
    })
    .filter((user) => {
      if (!searchQuery) return true;
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const nameMatch = fullName.includes(searchQuery);
      const courseMatch = user.courses.length > 0 && user.courses.some((c) => c.toLowerCase().includes(searchQuery));
      return nameMatch || courseMatch;
    });

  return NextResponse.json({ users: results });
}
