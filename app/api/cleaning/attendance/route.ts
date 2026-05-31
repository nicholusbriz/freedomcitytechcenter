import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import { markAttendanceSchema } from '@/lib/validations/cleaning-days';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = markAttendanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const { userId, status } = parsed.data;

  const registration = await CleaningRegistration.findOne({ userId });
  if (!registration) {
    return NextResponse.json({ message: 'Registration not found' }, { status: 404 });
  }

  registration.attendanceStatus = status;
  registration.markedAt = new Date();
  registration.markedBy = auth.user._id;
  await registration.save();

  return NextResponse.json({
    message: `Marked as ${status}`,
    attendanceStatus: status,
  });
}
