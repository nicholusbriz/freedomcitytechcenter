import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import CleaningRegistration from '@/lib/models/CleaningRegistration';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ studentId: string }> }
) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const { studentId } = await params;
  const registration = await CleaningRegistration.findOne({
    studentId,
    changeRequested: true,
  });

  if (!registration) {
    return NextResponse.json({ message: 'No pending change request' }, { status: 400 });
  }

  registration.changeRequested = false;
  registration.requestedNewDayId = null;
  await registration.save();

  return NextResponse.json({ message: 'Change request denied' });
}
