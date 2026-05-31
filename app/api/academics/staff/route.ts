import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.USER, ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  // Fetch all staff members (admins, tutors, super_admins)
  const staff = await User.find({
    role: { $in: ['admin', 'tutor', 'super_admin'] },
    isActive: true,
  }).select('firstName lastName email role profileImage bio');

  const staffList = staff.map((s) => ({
    id: s._id.toString(),
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    role: s.role,
    profileImage: s.profileImage,
    bio: s.bio,
  }));

  return NextResponse.json({ staff: staffList });
}
