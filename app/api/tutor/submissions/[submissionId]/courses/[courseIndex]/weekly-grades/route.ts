import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { hasRole } from '@/lib/auth/roles';
import WeeklyGrade from '@/lib/models/WeeklyGrade';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ submissionId: string; courseIndex: string }> }
) {
  try {
    const auth = await requireApiUser(req);
    if (auth.error) return auth.error;

    if (!hasRole(auth.user.role, ['tutor', 'admin', 'super_admin'])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { submissionId, courseIndex } = await params;

    // Get all weekly grades for this submission and course
    const weeklyGrades = await WeeklyGrade.find({
      submissionId,
      courseIndex: parseInt(courseIndex),
    }).sort({ weekNumber: 1 });

    return NextResponse.json({ weeklyGrades });
  } catch (error) {
    console.error('Error fetching weekly grades:', error);
    return NextResponse.json({ error: 'Failed to fetch weekly grades' }, { status: 500 });
  }
}
