import CleaningDay from '@/lib/models/CleaningDay';
import CleaningRegistration from '@/lib/models/CleaningRegistration';
import SystemSetting, { CLEANING_EDITS_KEY } from '@/lib/models/SystemSetting';
import type { ICleaningDay } from '@/lib/models/CleaningDay';
import type { Types } from 'mongoose';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

export function getDayOfWeek(date: Date): (typeof WEEKDAYS)[number] {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return names[date.getUTCDay()] as (typeof WEEKDAYS)[number];
}

/** Recalculate registration count and isFull (replaces PostgreSQL triggers). */
export async function recalculateDay(cleaningDayId: Types.ObjectId | string) {
  const id =
    typeof cleaningDayId === 'string' ? cleaningDayId : cleaningDayId.toString();
  const count = await CleaningRegistration.countDocuments({ cleaningDayId: id });
  const day = await CleaningDay.findById(id);
  if (!day) return null;

  day.currentRegistrations = count;
  day.isFull = count >= day.capacityLimit;
  day.updatedAt = new Date();
  await day.save();
  return day;
}

export async function recalculateDays(
  ...dayIds: (Types.ObjectId | string | null | undefined)[]
) {
  const unique = [...new Set(dayIds.filter(Boolean).map((d) => d!.toString()))];
  await Promise.all(unique.map((id) => recalculateDay(id)));
}

export async function getCleaningEditsEnabled(): Promise<boolean> {
  let setting = await SystemSetting.findOne({ settingKey: CLEANING_EDITS_KEY });
  if (!setting) {
    setting = await SystemSetting.create({
      settingKey: CLEANING_EDITS_KEY,
      settingValue: 'true',
      description: 'Allow students to request a cleaning day change',
    });
  }
  return setting.settingValue === 'true';
}

export async function setCleaningEditsEnabled(enabled: boolean) {
  await SystemSetting.findOneAndUpdate(
    { settingKey: CLEANING_EDITS_KEY },
    {
      settingKey: CLEANING_EDITS_KEY,
      settingValue: enabled ? 'true' : 'false',
      description: 'Allow students to request a cleaning day change',
    },
    { upsert: true, new: true }
  );
}

export function serializeCleaningDay(day: ICleaningDay) {
  const d = day.cleaningDate;
  return {
    id: day._id.toString(),
    dayOfWeek: day.dayOfWeek,
    cleaningDate: d.toISOString().slice(0, 10),
    capacityLimit: day.capacityLimit,
    currentRegistrations: day.currentRegistrations,
    isOpen: day.isOpen,
    isFull: day.isFull,
    spotsLeft: Math.max(0, day.capacityLimit - day.currentRegistrations),
    weekLabel: day.weekLabel || '',
  };
}

export function isDayAvailableForRegistration(
  day: ICleaningDay,
  now = new Date()
): boolean {
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  const dayStart = new Date(day.cleaningDate);
  dayStart.setUTCHours(0, 0, 0, 0);
  return day.isOpen && !day.isFull && dayStart >= today;
}

export async function createWeekSchedule(startDateIso: string, capacityLimit: number, weekLabel?: string) {
  const start = new Date(startDateIso);
  start.setUTCHours(12, 0, 0, 0);

  const created: ICleaningDay[] = [];
  const skipped: string[] = [];

  for (let i = 0; i < 5; i++) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    const dow = getDayOfWeek(date);
    if (!WEEKDAYS.includes(dow as (typeof WEEKDAYS)[number])) continue;

    const existing = await CleaningDay.findOne({ cleaningDate: date });
    if (existing) {
      skipped.push(date.toISOString().slice(0, 10));
      continue;
    }

    const day = await CleaningDay.create({
      dayOfWeek: dow,
      cleaningDate: date,
      capacityLimit,
      currentRegistrations: 0,
      isOpen: true,
      isFull: false,
      weekLabel: weekLabel || '',
    });
    created.push(day);
  }

  return { created, skipped };
}
