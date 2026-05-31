import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { recalculateDay, serializeCleaningDay } from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import { adjustCapacitySchema, toggleDaySchema } from '@/lib/validations/cleaning-days';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const { id } = await params;
  const day = await CleaningDay.findById(id);
  if (!day) {
    return NextResponse.json({ message: 'Cleaning day not found' }, { status: 404 });
  }

  const body = await request.json();

  if (body.capacityLimit !== undefined) {
    const parsed = adjustCapacitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Invalid capacity' },
        { status: 400 }
      );
    }
    day.capacityLimit = parsed.data.capacityLimit;
  }

  if (body.isOpen !== undefined) {
    const parsed = toggleDaySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: 'Invalid isOpen value' }, { status: 400 });
    }
    day.isOpen = parsed.data.isOpen;
  }

  await day.save();
  await recalculateDay(day._id);
  const updated = await CleaningDay.findById(id);

  return NextResponse.json({
    day: updated ? serializeCleaningDay(updated) : null,
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const { id } = await params;
  const day = await CleaningDay.findById(id);
  if (!day) {
    return NextResponse.json({ message: 'Cleaning day not found' }, { status: 404 });
  }

  // Check if there are any registrations for this day
  const registrationCount = await CleaningRegistration.countDocuments({ cleaningDayId: id });
  if (registrationCount > 0) {
    return NextResponse.json(
      { message: 'Cannot delete cleaning day with existing registrations. Remove all registrations first.' },
      { status: 400 }
    );
  }

  // Delete the cleaning day
  const deleted = await CleaningDay.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ message: 'Failed to delete cleaning day' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Cleaning day deleted successfully' });
}
