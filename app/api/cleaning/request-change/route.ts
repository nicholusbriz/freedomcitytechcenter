import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { getCleaningEditsEnabled, isDayAvailableForRegistration } from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import { requestChangeSchema } from '@/lib/validations/cleaning-days';

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  if (!(await getCleaningEditsEnabled())) {
    return NextResponse.json(
      { message: 'Day changes are currently disabled by admin' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = requestChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const registration = await CleaningRegistration.findOne({ userId: auth.user._id });
  if (!registration) {
    return NextResponse.json({ message: 'You are not registered yet' }, { status: 400 });
  }

  if (registration.changeRequested) {
    return NextResponse.json({ message: 'You already have a pending change request' }, { status: 400 });
  }

  const newDay = await CleaningDay.findById(parsed.data.requestedNewDayId);
  if (!newDay) {
    return NextResponse.json({ message: 'Requested day not found' }, { status: 404 });
  }

  if (registration.cleaningDayId.toString() === newDay._id.toString()) {
    return NextResponse.json({ message: 'You are already on that day' }, { status: 400 });
  }

  if (!isDayAvailableForRegistration(newDay)) {
    return NextResponse.json({ message: 'Requested day is not available' }, { status: 403 });
  }

  registration.changeRequested = true;
  registration.requestedNewDayId = newDay._id;
  await registration.save();

  return NextResponse.json({ message: 'Change request submitted for admin approval' });
}
