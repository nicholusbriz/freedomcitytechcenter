import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import User from '@/lib/models/User';
import { internshipSchema } from '@/lib/validations/academics';

export async function PUT(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = internshipSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  if (parsed.data.isDoing && !parsed.data.name?.trim()) {
    return NextResponse.json(
      { message: 'Internship name is required when doing an internship' },
      { status: 400 }
    );
  }

  const user = await User.findByIdAndUpdate(
    auth.user._id,
    {
      internship: {
        isDoing: parsed.data.isDoing,
        name: parsed.data.isDoing ? parsed.data.name?.trim() ?? null : null,
      },
    },
    { new: true }
  ).select('-passwordHash');

  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({
    internship: {
      isDoing: user.internship?.isDoing ?? false,
      name: user.internship?.name ?? null,
    },
  });
}
