import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import User from '@/lib/models/User';
import { bulkAssignSchema, bulkStatusSchema } from '@/lib/validations/academics';

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = bulkAssignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const tutor = await User.findOne({ _id: parsed.data.tutorId, role: ROLES.TUTOR });
  if (!tutor) {
    return NextResponse.json({ message: 'Tutor not found' }, { status: 404 });
  }

  await User.updateMany(
    { _id: { $in: parsed.data.userIds }, role: ROLES.USER },
    { assignedTutorId: tutor._id }
  );

  return NextResponse.json({
    message: `Assigned ${parsed.data.userIds.length} users to ${tutor.firstName} ${tutor.lastName}`,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = bulkStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  await User.updateMany(
    { _id: { $in: parsed.data.userIds }, role: ROLES.USER },
    { status: parsed.data.status }
  );

  return NextResponse.json({
    message: `Updated status for ${parsed.data.userIds.length} users`,
  });
}
