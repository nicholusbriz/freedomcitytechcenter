import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { recalculateDay } from '@/lib/cleaning-days/service';
import CleaningRegistration from '@/lib/models/CleaningRegistration';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ studentId: string }> }
) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const { studentId } = await params;
  const registration = await CleaningRegistration.findOneAndDelete({ studentId });
  if (!registration) {
    return NextResponse.json({ message: 'Registration not found' }, { status: 404 });
  }

  await recalculateDay(registration.cleaningDayId);

  return NextResponse.json({ message: 'Student removed from cleaning day' });
}
