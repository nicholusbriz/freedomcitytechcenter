import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import Submission from '@/lib/models/Submission';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import CleaningDay from '@/lib/models/CleaningDay';
import Semester from '@/lib/models/Semester';
import { DEFAULT_SEMESTER_NAME } from '@/lib/constants/semester';
import { verifyToken } from '@/lib/auth';
import { isAdminRole, isSuperAdminRole } from '@/lib/auth/roles';
import type { UserRole } from '@/lib/types/user';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || (!isAdminRole(decoded.role as UserRole) && !isSuperAdminRole(decoded.role as UserRole))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();

    const totalUsers = await User.countDocuments({ role: 'user' as const });
    const totalTutors = await User.countDocuments({ role: 'tutor' as const });
    const totalAdmins = await User.countDocuments({ role: 'admin' as const });

    const activeSemester = await Semester.findOne({ name: DEFAULT_SEMESTER_NAME });
    const semesterId = activeSemester?._id;

    let totalSubmissions = 0;
    let completedSubmissions = 0;
    let pendingSubmissions = 0;
    let inProgressSubmissions = 0;

    if (semesterId) {
      const submissions = await Submission.find({ semesterId });
      totalSubmissions = submissions.length;
      completedSubmissions = submissions.filter(s => s.status === 'completed').length;
      pendingSubmissions = submissions.filter(s => s.status === 'pending').length;
      inProgressSubmissions = submissions.filter(s => s.status === 'in-progress').length;
    }

    const totalCleaningDays = await CleaningDay.countDocuments();
    const totalCleaningRegistrations = await CleaningRegistration.countDocuments();
    const pendingAttendance = await CleaningRegistration.countDocuments({ attendanceStatus: 'pending' });
    const presentAttendance = await CleaningRegistration.countDocuments({ attendanceStatus: 'present' });
    const absentAttendance = await CleaningRegistration.countDocuments({ attendanceStatus: 'absent' });

    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email createdAt');

    const analytics = {
      users: {
        total: totalUsers,
        tutors: totalTutors,
        admins: totalAdmins,
        recent: recentUsers
      },
      academics: {
        totalSubmissions,
        completedSubmissions,
        pendingSubmissions,
        inProgressSubmissions,
        completionRate: totalSubmissions > 0
          ? Math.round((completedSubmissions / totalSubmissions) * 100)
          : 0
      },
      cleaning: {
        totalDays: totalCleaningDays,
        totalRegistrations: totalCleaningRegistrations,
        pendingAttendance,
        presentAttendance,
        absentAttendance,
        attendanceRate: totalCleaningRegistrations > 0
          ? Math.round((presentAttendance / totalCleaningRegistrations) * 100)
          : 0
      },
      semester: activeSemester ? {
        name: activeSemester.name,
        submissionDeadline: activeSemester.submissionDeadline,
        gradingDeadline: activeSemester.gradingDeadline
      } : null
    };

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
