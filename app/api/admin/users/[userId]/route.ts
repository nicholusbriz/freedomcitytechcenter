import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import User from '@/lib/models/User';

type RouteContext = { params: Promise<{ userId: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const { userId } = await context.params;

  const user = await User.findById(userId).select('-password');
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const { userId } = await context.params;

  if (auth.user!._id.toString() === userId) {
    return NextResponse.json({ message: 'Cannot delete your own account' }, { status: 400 });
  }

  const target = await User.findById(userId);
  if (!target) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  if (target.role === ROLES.SUPER_ADMIN) {
    return NextResponse.json({ message: 'Cannot delete super admin' }, { status: 403 });
  }

  await User.findByIdAndDelete(userId);
  return NextResponse.json({ message: 'User deleted' });
}
