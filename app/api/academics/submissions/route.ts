import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { getActiveSemester } from '@/lib/academics/semester';
import { recalculateSubmissionMetrics, serializeSubmission } from '@/lib/academics/serialize';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';
import { submitCoursesSchema } from '@/lib/validations/academics';

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = submitCoursesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const semester = await getActiveSemester();
  // Semester will always be available (auto-created if not exists)
  // Removed semester limitations - editing is always enabled

  if (!semester) {
    return NextResponse.json({ message: 'No active semester configured' }, { status: 400 });
  }

  const userId = auth.user._id;
  let submission = await Submission.findOne({
    userId,
    semesterId: semester._id,
  });

  const now = new Date();

  if (submission) {
    const hasGrades = submission.courses.some((c) => c.grade);
    if (hasGrades) {
      return NextResponse.json(
        { message: 'Cannot replace courses after grading has started. Contact your tutor or admin.' },
        { status: 403 }
      );
    }

    submission.courses = parsed.data.courses.map((c) => ({
      name: c.name,
      credits: c.credits,
      grade: null,
      gradePoints: null,
      currentWeekGrade: null,
      currentWeekGradePoints: null,
      currentWeekNumber: null,
      lastUpdatedBy: null,
      lastUpdatedAt: null,
      gradeHistory: [],
    }));
    submission.takesReligion = parsed.data.takesReligion;
    submission.lastEditedAt = now;
    submission.submittedAt = now;
  } else {
    submission = await Submission.create({
      userId,
      semesterId: semester!._id,
      courses: parsed.data.courses.map((c) => ({
        name: c.name,
        credits: c.credits,
      })),
      takesReligion: parsed.data.takesReligion,
      submittedAt: now,
      lastEditedAt: now,
    });
  }

  recalculateSubmissionMetrics(submission);
  await submission.save();

  // Sync courses to user profile for centralized data
  const profileCourses = parsed.data.courses.map((c) => ({
    name: c.name,
    code: '', // Will be populated if needed
  }));
  await User.findByIdAndUpdate(userId, {
    courses: profileCourses,
    takesReligion: parsed.data.takesReligion,
  });

  return NextResponse.json({ submission: serializeSubmission(submission) });
}
