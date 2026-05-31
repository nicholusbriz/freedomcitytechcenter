import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth/api-guard';
import { ROLES } from '@/lib/auth/roles';
import { getCleaningEditsEnabled, serializeCleaningDay } from '@/lib/cleaning-days/service';
import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import User from '@/lib/models/User';

const MANAGE_ROLES = [ROLES.TUTOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];

export async function GET(request: NextRequest) {
  const auth = await requireApiUser(request, MANAGE_ROLES);
  if (auth.error) return auth.error;

  const editsEnabled = await getCleaningEditsEnabled();
  const days = await CleaningDay.find({}).sort({ cleaningDate: 1 });
  const registrations = await CleaningRegistration.find({});

  const userIds = registrations.map((r) => r.userId);
  const registeredUsers = await User.find({ _id: { $in: userIds } }).select(
    'firstName lastName email'
  );
  const userMap = new Map(registeredUsers.map((u) => [u._id.toString(), u]));

  const allUsers = await User.find({ role: ROLES.USER })
    .select('firstName lastName email')
    .sort({ lastName: 1 });

  const regByUser = new Map(registrations.map((r) => [r.userId.toString(), r]));
  const dayMap = new Map(days.map((d) => [d._id.toString(), d]));

  const daysPayload = days.map((day) => {
    const dayRegs = registrations.filter(
      (r) => r.cleaningDayId.toString() === day._id.toString()
    );
    const usersOnDay = dayRegs
      .map((r) => {
        const u = userMap.get(r.userId.toString());
        if (!u) return null;
        return {
          id: u._id.toString(),
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
        };
      })
      .filter(Boolean);

    return { ...serializeCleaningDay(day), students: usersOnDay };
  });

  const usersPayload = allUsers.map((u) => {
    const reg = regByUser.get(u._id.toString());
    const day = reg ? dayMap.get(reg.cleaningDayId.toString()) : null;
    let requestedDayLabel: string | null = null;
    if (reg?.requestedNewDayId) {
      const rd = dayMap.get(reg.requestedNewDayId.toString());
      if (rd) requestedDayLabel = `${rd.dayOfWeek} ${rd.cleaningDate.toISOString().slice(0, 10)}`;
    }
    return {
      id: u._id.toString(),
      userId: u._id.toString(),
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      cleaningDate: day ? day.cleaningDate.toISOString().slice(0, 10) : null,
      dayOfWeek: day?.dayOfWeek ?? null,
      changeRequested: reg?.changeRequested ?? false,
      requestedDayLabel,
    };
  });

  const changeRequests = registrations
    .filter((r) => r.changeRequested && r.requestedNewDayId)
    .map((r) => {
      const u = userMap.get(r.userId.toString());
      const current = dayMap.get(r.cleaningDayId.toString());
      const requested = dayMap.get(r.requestedNewDayId!.toString());
      return {
        userId: r.userId.toString(),
        userName: u ? `${u.firstName} ${u.lastName}` : 'Unknown',
        email: u?.email ?? '',
        currentDay: current
          ? `${current.dayOfWeek} ${current.cleaningDate.toISOString().slice(0, 10)}`
          : '—',
        requestedDay: requested
          ? `${requested.dayOfWeek} ${requested.cleaningDate.toISOString().slice(0, 10)}`
          : '—',
        registrationId: r._id.toString(),
      };
    });

  return NextResponse.json({
    editsEnabled,
    days: daysPayload,
    users: usersPayload,
    changeRequests,
  });
}
