import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import {
  getCleaningEditsEnabled,
  isDayAvailableForRegistration,
  serializeCleaningDay,
} from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import User from '@/lib/models/User';

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request);
  if (auth.error) return auth.error;

  const editsEnabled = await getCleaningEditsEnabled();
  const registration = await CleaningRegistration.findOne({
    userId: auth.user._id,
  });

  let myDay = null;
  let classmates: { id: string; firstName: string; lastName: string; email: string }[] = [];

  if (registration) {
    const day = await CleaningDay.findById(registration.cleaningDayId);
    if (day) myDay = serializeCleaningDay(day);

    const others = await CleaningRegistration.find({
      cleaningDayId: registration.cleaningDayId,
      userId: { $ne: auth.user._id },
    }).select('userId');

    const ids = others.map((o) => o.userId);
    const users = await User.find({ _id: { $in: ids } }).select('firstName lastName email');
    classmates = users.map((u) => ({
      id: u._id.toString(),
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
    }));
  }

  const allDays = await CleaningDay.find({}).sort({ cleaningDate: 1 });

  // Get registered students for each day
  const allDaysWithStudents = await Promise.all(
    allDays.map(async (day) => {
      const registrations = await CleaningRegistration.find({
        cleaningDayId: day._id,
      }).select('userId');

      const userIds = registrations.map((r) => r.userId);
      const students = await User.find({ _id: { $in: userIds } }).select('firstName lastName email');

      return {
        ...serializeCleaningDay(day),
        registeredStudents: students.map((u) => ({
          id: u._id.toString(),
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
        })),
      };
    })
  );

  const availableDays = !registration
    ? allDays.filter((d) => isDayAvailableForRegistration(d)).map(serializeCleaningDay)
    : [];

  const changeRequestDays =
    registration && editsEnabled && !registration.changeRequested
      ? allDays
        .filter(
          (d) =>
            isDayAvailableForRegistration(d) &&
            d._id.toString() !== registration.cleaningDayId.toString()
        )
        .map(serializeCleaningDay)
      : [];

  let requestedDay = null;
  if (registration?.requestedNewDayId) {
    const rd = await CleaningDay.findById(registration.requestedNewDayId);
    if (rd) requestedDay = serializeCleaningDay(rd);
  }

  return NextResponse.json({
    editsEnabled,
    myRegistration: registration
      ? {
        id: registration._id.toString(),
        userId: registration.userId.toString(),
        cleaningDayId: registration.cleaningDayId.toString(),
        changeRequested: registration.changeRequested,
        requestedNewDayId: registration.requestedNewDayId?.toString() ?? null,
        attendanceStatus: registration.attendanceStatus,
        requestedDay,
      }
      : null,
    myDay,
    classmates,
    availableDays,
    changeRequestDays,
    allDays: allDaysWithStudents,
  });
}
