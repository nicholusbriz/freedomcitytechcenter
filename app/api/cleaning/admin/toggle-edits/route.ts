import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { setCleaningEditsEnabled } from '@/lib/cleaning-days/service';
import { toggleEditsSchema } from '@/lib/validations/cleaning-days';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function POST(request: NextRequest) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = toggleEditsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid input' }, { status: 400 });
  }

  await setCleaningEditsEnabled(parsed.data.enabled);

  return NextResponse.json({
    editsEnabled: parsed.data.enabled,
    message: parsed.data.enabled
      ? 'Users can request day changes'
      : 'User day changes disabled',
  });
}
