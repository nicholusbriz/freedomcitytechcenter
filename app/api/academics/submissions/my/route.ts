import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { getActiveSemester } from '@/lib/academics/semester';
import { serializeSemester, serializeSubmission } from '@/lib/academics/serialize';
import Submission from '@/lib/models/Submission';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const semester = await getActiveSemester();
  if (!semester) {
    return NextResponse.json({ semester: null, submission: null, assignedTutor: null });
  }

  const submission = await Submission.findOne({
    userId: auth.user._id,
    semesterId: semester._id,
  });

  let assignedTutor: { name: string; email: string } | null = null;
  if (auth.user.assignedTutorId) {
    const tutor = await User.findById(auth.user.assignedTutorId).select('firstName lastName email');
    if (tutor) {
      assignedTutor = {
        name: `${tutor.firstName} ${tutor.lastName}`,
        email: tutor.email,
      };
    }
  }

  return NextResponse.json({
    semester: serializeSemester(semester),
    submission: submission ? serializeSubmission(submission) : null,
    assignedTutor,
  });
}
