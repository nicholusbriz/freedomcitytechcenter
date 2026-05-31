import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { serializeUser } from '@/lib/auth/serialize-user';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
  return NextResponse.json({ users: users.map(serializeUser) });
}
