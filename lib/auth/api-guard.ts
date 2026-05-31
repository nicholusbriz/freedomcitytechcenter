import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { verifyToken } from '@/lib/auth';
import type { UserRole } from '@/lib/types/user';
import { hasRole } from '@/lib/auth/roles';

export async function requireApiUser(
  request: NextRequest,
  allowedRoles?: UserRole[]
) {
  const token = request.cookies.get('token')?.value || request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) {
    return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return { error: NextResponse.json({ message: 'Invalid token' }, { status: 401 }) };
  }

  await connectDB();
  const user = await User.findById(decoded.userId).select('-passwordHash');
  if (!user) {
    return { error: NextResponse.json({ message: 'User not found' }, { status: 404 }) };
  }

  if (allowedRoles && !hasRole(user.role as UserRole, allowedRoles)) {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) };
  }

  return { user };
}
