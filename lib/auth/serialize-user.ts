import type { IUser } from '@/lib/models/User';

export function serializeUser(user: IUser) {
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    assignedTutorId: user.assignedTutorId?.toString() ?? null,
    profileImage: user.profileImage ?? null,
    bio: user.bio ?? null,
    isActive: user.isActive,
    status: user.status ?? 'active',
    internship: {
      isDoing: user.internship?.isDoing ?? false,
      name: user.internship?.name ?? null,
    },
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt ?? null,
  };
}
