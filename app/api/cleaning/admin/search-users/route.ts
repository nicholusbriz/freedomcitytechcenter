import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import User from '@/lib/models/User';
import mongoose from 'mongoose';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const q = request.nextUrl.searchParams.get('q')?.trim().toLowerCase() ?? '';
  if (q.length < 2) {
    return NextResponse.json({ users: [] });
  }

  const registeredIds = await CleaningRegistration.find({}).distinct('userId') as mongoose.Types.ObjectId[];
  const users = await User.find({
    role: ROLES.USER,
    _id: { $nin: registeredIds },
  })
    .select('firstName lastName email')
    .sort({ lastName: 1 });

  const filtered = users
    .filter((u) => {
      const full = `${u.firstName} ${u.lastName}`.toLowerCase();
      return full.includes(q) || u.email.toLowerCase().includes(q);
    })
    .slice(0, 20)
    .map((u) => ({
      id: u._id.toString(),
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
    }));

  return NextResponse.json({ users: filtered });
}
