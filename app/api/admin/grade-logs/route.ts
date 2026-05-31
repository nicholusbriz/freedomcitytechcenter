import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import GradeChangeLog from '@/lib/models/GradeChangeLog';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, [ROLES.ADMIN, ROLES.SUPER_ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const tutorId = searchParams.get('tutorId');
  const userId = searchParams.get('userId') ?? searchParams.get('studentId');
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  const query: Record<string, unknown> = {};
  if (tutorId) query.changedBy = tutorId;
  if (userId) query.userId = userId;
  if (from || to) {
    query.changedAt = {};
    if (from) (query.changedAt as Record<string, Date>).$gte = new Date(from);
    if (to) (query.changedAt as Record<string, Date>).$lte = new Date(to);
  }

  const logs = await GradeChangeLog.find(query).sort({ changedAt: -1 }).limit(200);

  return NextResponse.json({
    logs: logs.map((log) => ({
      id: log._id.toString(),
      changedAt: log.changedAt.toISOString(),
      userName: log.userName,
      courseName: log.courseName,
      oldGrade: log.oldGrade,
      newGrade: log.newGrade,
      changedByName: log.changedByName,
      changedByRole: log.changedByRole,
      semesterName: log.semesterName,
    })),
  });
}
