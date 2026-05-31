import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { recalculateDays } from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import User from '@/lib/models/User';
import { manualAssignSchema } from '@/lib/validations/cleaning-days';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = manualAssignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const user = await User.findOne({ _id: parsed.data.userId, role: ROLES.USER });
  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  const day = await CleaningDay.findById(parsed.data.cleaningDayId);
  if (!day) {
    return NextResponse.json({ message: 'Cleaning day not found' }, { status: 404 });
  }

  const existing = await CleaningRegistration.findOne({ userId: user._id });
  const oldDayId = existing?.cleaningDayId?.toString();

  if (existing) {
    existing.cleaningDayId = day._id;
    existing.changeRequested = false;
    existing.requestedNewDayId = null;
    await existing.save();
  } else {
    await CleaningRegistration.create({
      userId: user._id,
      cleaningDayId: day._id,
    });
  }

  await recalculateDays(oldDayId, day._id);

  return NextResponse.json({
    message: `Assigned ${user.firstName} ${user.lastName} to ${day.dayOfWeek}`,
  });
}
