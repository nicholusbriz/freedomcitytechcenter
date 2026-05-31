import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import {
  isDayAvailableForRegistration,
  recalculateDay,
  serializeCleaningDay,
} from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import { registerCleaningDaySchema } from '@/lib/validations/cleaning-days';

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = registerCleaningDaySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const existing = await CleaningRegistration.findOne({ userId: auth.user._id });
  if (existing) {
    return NextResponse.json(
      { message: 'You are already registered for a cleaning day' },
      { status: 400 }
    );
  }

  const day = await CleaningDay.findById(parsed.data.cleaningDayId);
  if (!day) {
    return NextResponse.json({ message: 'Cleaning day not found' }, { status: 404 });
  }

  if (!isDayAvailableForRegistration(day)) {
    return NextResponse.json(
      { message: 'This day is not available for registration' },
      { status: 403 }
    );
  }

  const registration = await CleaningRegistration.create({
    userId: auth.user._id,
    cleaningDayId: day._id,
  });

  await recalculateDay(day._id);

  const updatedDay = await CleaningDay.findById(day._id);

  return NextResponse.json({
    message: 'Registered successfully',
    registration: {
      id: registration._id.toString(),
      cleaningDayId: day._id.toString(),
    },
    day: updatedDay ? serializeCleaningDay(updatedDay) : null,
  });
}
