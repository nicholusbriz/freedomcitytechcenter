import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import User from '@/lib/models/User';
import Submission from '@/lib/models/Submission';
import CleaningDay from '@/lib/models/CleaningDay';
import { serializeSubmission } from '@/lib/academics/serialize';
import { getActiveSemester } from '@/lib/academics/semester';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    if (auth.error) return auth.error;

    const { id } = await context.params;

    // Fetch user data
    const user = await User.findById(id)
      .select('-password')
      .populate('cleaningDayId');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch cleaning day
    let cleaningDay = null;
    if (user.cleaningDayId) {
      const day = await CleaningDay.findById(user.cleaningDayId);
      if (day) {
        cleaningDay = {
          id: day._id.toString(),
          dayOfWeek: day.dayOfWeek,
          cleaningDate: day.cleaningDate.toISOString().slice(0, 10),
        };
      }
    }

    // Fetch submission data
    const semester = await getActiveSemester();
    let submission = null;
    if (semester) {
      const submissionDoc = await Submission.findOne({
        userId: id,
        semesterId: semester._id,
      });
      submission = submissionDoc ? serializeSubmission(submissionDoc) : null;
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        bio: user.bio,
        profileImage: user.profileImage,
        internship: user.internship,
        courses: user.courses,
        takesReligion: user.takesReligion,
        cleaningDay,
      },
      semester: semester ? {
        id: semester._id.toString(),
        name: semester.name,
        isActive: semester.isActive,
        submissionDeadline: semester.submissionDeadline.toISOString(),
        gradingDeadline: semester.gradingDeadline.toISOString(),
        canEdit: semester.canEdit,
        createdAt: semester.createdAt.toISOString(),
      } : null,
      submission,
    });
  } catch (error) {
    console.error('Error fetching student profile:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}
