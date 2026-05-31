import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { serializeUser } from '@/lib/auth/serialize-user';
import User from '@/lib/models/User';
import { updateRoleSchema } from '@/lib/validations/auth';

type RouteContext = { params: Promise<{ userId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const { userId } = await context.params;
  const body = await request.json();
  const parsed = updateRoleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid role' },
      { status: 400 }
    );
  }

  const target = await User.findById(userId);
  if (!target) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  if (target.role === ROLES.SUPER_ADMIN) {
    return NextResponse.json({ message: 'Cannot change super admin role' }, { status: 403 });
  }

  target.role = parsed.data.role;
  await target.save();

  return NextResponse.json(serializeUser(target));
}
