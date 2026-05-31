import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { recalculateDays } from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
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

  if (!registration?.requestedNewDayId) {
    return NextResponse.json({ message: 'No pending change request' }, { status: 400 });
  }

  const newDay = await CleaningDay.findById(registration.requestedNewDayId);
  if (!newDay) {
    return NextResponse.json({ message: 'Requested day not found' }, { status: 404 });
  }

  if (newDay.isFull) {
    return NextResponse.json({ message: 'Requested day is full' }, { status: 403 });
  }

  const oldDayId = registration.cleaningDayId.toString();
  registration.cleaningDayId = newDay._id;
  registration.changeRequested = false;
  registration.requestedNewDayId = null;
  await registration.save();

  await recalculateDays(oldDayId, newDay._id);

  return NextResponse.json({ message: 'Change request approved' });
}
