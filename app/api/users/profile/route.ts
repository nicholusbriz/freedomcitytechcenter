import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import User from '@/lib/models/User';
import CleaningDay from '@/lib/models/CleaningDay';
import { z } from 'zod';

const userProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  profileImage: z.string().url().optional().nullable(),
  bio: z.string().optional().nullable(),
  internship: z.object({
    isDoing: z.boolean(),
    name: z.string().nullable().optional(),
    company: z.string().nullable().optional(),
    role: z.string().nullable().optional(),
  }).optional(),
  courses: z.array(z.object({
    name: z.string(),
    code: z.string(),
  })).optional(),
  takesReligion: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const user = await User.findById(auth.user._id)
    .select('-passwordHash -resetToken -resetTokenExpires')
    .populate('cleaningDayId')
    .populate('assignedTutorId', 'firstName lastName email');

  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  let cleaningDay = null;
  if (user.cleaningDayId) {
    const day = await CleaningDay.findById(user.cleaningDayId);
    if (day) {
      cleaningDay = {
        id: day._id.toString(),
        dayOfWeek: day.dayOfWeek,
        cleaningDate: day.cleaningDate.toISOString().slice(0, 10),
        capacityLimit: day.capacityLimit,
        currentRegistrations: day.currentRegistrations,
        spotsLeft: Math.max(0, day.capacityLimit - day.currentRegistrations),
        isOpen: day.isOpen,
        isFull: day.isFull,
      };
    }
  }

  type PopulatedTutor = { _id: { toString: () => string }; firstName: string; lastName: string; email: string };
  const assignedTutor =
    user.assignedTutorId &&
      typeof user.assignedTutorId === 'object' &&
      'firstName' in user.assignedTutorId
      ? (() => {
        const tutor = user.assignedTutorId as unknown as PopulatedTutor;
        return {
          id: tutor._id.toString(),
          firstName: tutor.firstName,
          lastName: tutor.lastName,
          email: tutor.email,
        };
      })()
      : null;

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profileImage: user.profileImage,
      bio: user.bio,
      internship: user.internship,
      courses: user.courses,
      takesReligion: user.takesReligion,
      cleaningDay,
      assignedTutor,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = userProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const user = await User.findById(auth.user._id);
  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  // Update fields
  if (parsed.data.firstName) user.firstName = parsed.data.firstName;
  if (parsed.data.lastName) user.lastName = parsed.data.lastName;
  if (parsed.data.phone) user.phone = parsed.data.phone;
  if (parsed.data.profileImage !== undefined) {
    user.profileImage = parsed.data.profileImage;
  }
  if (parsed.data.bio !== undefined) {
    user.bio = parsed.data.bio;
  }
  if (parsed.data.internship) {
    user.internship = {
      isDoing: parsed.data.internship.isDoing,
      name: parsed.data.internship.name || null,
      company: parsed.data.internship.company || null,
      role: parsed.data.internship.role || null,
    };
  }
  if (parsed.data.courses !== undefined) user.courses = parsed.data.courses;
  if (parsed.data.takesReligion !== undefined) user.takesReligion = parsed.data.takesReligion;

  await user.save();

  return NextResponse.json({
    message: 'Profile updated successfully',
    user: {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      bio: user.bio,
      internship: user.internship,
      courses: user.courses,
      takesReligion: user.takesReligion,
    },
  });
}
