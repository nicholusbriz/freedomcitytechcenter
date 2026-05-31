import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import WeeklyGrade from '@/lib/models/WeeklyGrade';
import Submission from '@/lib/models/Submission';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireApiUser(req);
    if (auth.error) return auth.error;

    const userId = auth.user._id.toString();

    // Get the user's current submission
    const submission = await Submission.findOne({ userId }).sort({ createdAt: -1 });
    if (!submission) {
      return NextResponse.json({ weeklyGrades: [], submissionId: null });
    }

    // Get all weekly grades for this student's submission
    const weeklyGrades = await WeeklyGrade.find({ submissionId: submission._id })
      .sort({ courseIndex: 1, weekNumber: 1 });

    return NextResponse.json({ weeklyGrades, submissionId: submission._id.toString() });
  } catch (error) {
    console.error('Error fetching weekly grades:', error);
    return NextResponse.json({ error: 'Failed to fetch weekly grades' }, { status: 500 });
  }
}
