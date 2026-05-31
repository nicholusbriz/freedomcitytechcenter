import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { serializeUser } from '@/lib/auth/serialize-user';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    if (auth.error) return auth.error;
    return NextResponse.json(serializeUser(auth.user!));
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({ message: 'Failed to get user' }, { status: 500 });
  }
}
