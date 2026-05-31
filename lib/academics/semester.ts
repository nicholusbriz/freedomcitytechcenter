import Semester from '@/lib/models/Semester';
import type { ISemester } from '@/lib/models/Semester';
import { DEFAULT_SEMESTER_NAME } from '@/lib/constants/semester';

export async function getActiveSemester(): Promise<ISemester | null> {
  // Always use the default semester (2026)
  let semester = await Semester.findOne({ name: DEFAULT_SEMESTER_NAME });

  // If default semester doesn't exist, create it
  if (!semester) {
    semester = await Semester.create({
      name: DEFAULT_SEMESTER_NAME,
      isActive: true,
      submissionDeadline: new Date('2026-12-31'),
      gradingDeadline: new Date('2027-01-31'),
      canEdit: true,
    });
  }

  return semester;
}

export async function requireActiveSemester(): Promise<ISemester> {
  const semester = await getActiveSemester();
  if (!semester) {
    throw new Error('No active semester configured');
  }
  return semester;
}
