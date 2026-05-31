import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { hasRole } from '@/lib/auth/roles';
import WeeklyGrade from '@/lib/models/WeeklyGrade';
import Submission from '@/lib/models/Submission';
import { getGradePoints } from '@/lib/utils/grades';
import GradeChangeLog from '@/lib/models/GradeChangeLog';
import Semester from '@/lib/models/Semester';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireApiUser(req);
    if (auth.error) return auth.error;

    if (!hasRole(auth.user.role, ['tutor', 'admin', 'super_admin'])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { submissionId, courseIndex, weekNumber, grade } = body;

    if (!submissionId || courseIndex === undefined || !weekNumber || !grade) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (weekNumber < 1 || weekNumber > 7) {
      return NextResponse.json({ error: 'Week number must be between 1 and 7' }, { status: 400 });
    }

    // Validate grade
    const gradePoints = getGradePoints(grade);
    if (gradePoints === null) {
      return NextResponse.json({ error: 'Invalid grade' }, { status: 400 });
    }

    // Get submission
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const course = submission.courses[courseIndex];
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Get semester
    const semester = await Semester.findById(submission.semesterId);
    if (!semester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 });
    }

    // Check if weekly grade already exists for this week
    const existingGrade = await WeeklyGrade.findOne({
      submissionId,
      courseIndex,
      weekNumber,
    });

    if (existingGrade) {
      // Update existing grade
      existingGrade.grade = grade;
      existingGrade.gradePoints = gradePoints;
      existingGrade.gradedBy = auth.user._id;
      existingGrade.gradedByName = `${auth.user.firstName} ${auth.user.lastName}`;
      existingGrade.gradedByRole = auth.user.role;
      existingGrade.gradedAt = new Date();
      await existingGrade.save();
    } else {
      // Create new weekly grade
      await WeeklyGrade.create({
        submissionId,
        userId: submission.userId,
        semesterId: submission.semesterId,
        courseIndex,
        courseName: course.name,
        weekNumber,
        grade,
        gradePoints,
        gradedBy: auth.user._id,
        gradedByName: `${auth.user.firstName} ${auth.user.lastName}`,
        gradedByRole: auth.user.role,
        gradedAt: new Date(),
      });
    }

    // Update submission's current week grade if this is the most recent week
    if (!course.currentWeekNumber || weekNumber > course.currentWeekNumber) {
      course.currentWeekGrade = grade;
      course.currentWeekGradePoints = gradePoints;
      course.currentWeekNumber = weekNumber;
      course.grade = grade;
      course.gradePoints = gradePoints;
      course.lastUpdatedBy = auth.user._id;
      course.lastUpdatedAt = new Date();

      // Add to grade history
      course.gradeHistory.push({
        oldGrade: course.grade,
        newGrade: grade,
        changedBy: auth.user._id,
        changedAt: new Date(),
      });

      await submission.save();
    }

    // Log grade change
    await GradeChangeLog.create({
      submissionId,
      userId: submission.userId,
      userName: `${auth.user.firstName} ${auth.user.lastName}`, // This should be the user's name, not the grader's
      courseName: course.name,
      oldGrade: existingGrade?.grade ?? null,
      newGrade: grade,
      changedBy: auth.user._id,
      changedByName: `${auth.user.firstName} ${auth.user.lastName}`,
      changedByRole: auth.user.role,
      changedAt: new Date(),
      semesterId: submission.semesterId,
      semesterName: semester.name,
    });

    return NextResponse.json({ success: true, message: 'Weekly grade saved successfully' });
  } catch (error) {
    console.error('Error saving weekly grade:', error);
    return NextResponse.json({ error: 'Failed to save weekly grade' }, { status: 500 });
  }
}
