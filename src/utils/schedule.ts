import type { DaySchedule, Space } from '@/src/types/models';
import { addDaysISO, todayISODate } from '@/src/utils/dates';
import { parseTimeToMinutes } from '@/src/utils/pricing';

export function minutesToTime(total: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, Math.round(total)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addHoursToTime(time: string, hours: number): string {
  return minutesToTime(parseTimeToMinutes(time) + hours * 60);
}

export function weekdayFromISO(iso: string): number {
  return new Date(`${iso}T12:00:00`).getDay();
}

export function isPastDate(iso: string, today = todayISODate()): boolean {
  return iso < today;
}

export function defaultWeeklyHours(
  openTime = '09:00',
  closeTime = '18:00',
  openDays: number[] = [1, 2, 3, 4, 5],
): DaySchedule[] {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    open: openDays.includes(day),
    openTime,
    closeTime,
  }));
}

/** Normalize weekly hours from new or legacy space fields. */
export function normalizeWeeklyHours(input: {
  weeklyHours?: DaySchedule[] | null;
  availableDays?: number[];
  openTime?: string;
  closeTime?: string;
}): DaySchedule[] {
  const openTime = input.openTime || '09:00';
  const closeTime = input.closeTime || '18:00';
  if (input.weeklyHours?.length) {
    const byDay = new Map(input.weeklyHours.map((h) => [h.day, h]));
    return [0, 1, 2, 3, 4, 5, 6].map((day) => {
      const existing = byDay.get(day);
      if (existing) {
        return {
          day,
          open: Boolean(existing.open),
          openTime: existing.openTime || openTime,
          closeTime: existing.closeTime || closeTime,
        };
      }
      return { day, open: false, openTime, closeTime };
    });
  }
  return defaultWeeklyHours(openTime, closeTime, input.availableDays ?? [1, 2, 3, 4, 5]);
}

export function deriveLegacyAvailability(weeklyHours: DaySchedule[]) {
  const openDays = weeklyHours.filter((h) => h.open);
  return {
    availableDays: openDays.map((h) => h.day),
    openTime: openDays[0]?.openTime ?? '09:00',
    closeTime: openDays[0]?.closeTime ?? '18:00',
  };
}

export function getDaySchedule(
  space: Pick<Space, 'weeklyHours' | 'availableDays' | 'openTime' | 'closeTime'>,
  day: number,
): DaySchedule {
  return normalizeWeeklyHours(space)[day] ?? {
    day,
    open: false,
    openTime: '09:00',
    closeTime: '18:00',
  };
}

/** Hours for a calendar date, or null if closed/blocked. */
export function getHoursForDate(
  space: Pick<
    Space,
    'weeklyHours' | 'availableDays' | 'openTime' | 'closeTime' | 'blockedDates'
  >,
  iso: string,
): { openTime: string; closeTime: string } | null {
  if (space.blockedDates?.includes(iso)) return null;
  const schedule = getDaySchedule(space, weekdayFromISO(iso));
  if (!schedule.open) return null;
  return { openTime: schedule.openTime, closeTime: schedule.closeTime };
}

export type DateAvailabilityOptions = {
  availableDays?: number[];
  weeklyHours?: DaySchedule[];
  blockedDates?: string[];
  today?: string;
};

export function isDayOpen(
  iso: string,
  availableDays?: number[],
  weeklyHours?: DaySchedule[],
): boolean {
  if (weeklyHours?.length) {
    return Boolean(normalizeWeeklyHours({ weeklyHours })[weekdayFromISO(iso)]?.open);
  }
  if (!availableDays?.length) return true;
  return availableDays.includes(weekdayFromISO(iso));
}

export function isSelectableDate(
  iso: string,
  options?: DateAvailabilityOptions | number[],
): boolean {
  const opts: DateAvailabilityOptions = Array.isArray(options)
    ? { availableDays: options }
    : options ?? {};
  const today = opts.today ?? todayISODate();
  if (isPastDate(iso, today)) return false;
  if (opts.blockedDates?.includes(iso)) return false;
  return isDayOpen(iso, opts.availableDays, opts.weeklyHours);
}

/** Next date on/after `from` that is open (and not past/blocked). */
export function nextOpenDate(
  from: string,
  options?: DateAvailabilityOptions | number[],
  today = todayISODate(),
): string {
  const opts: DateAvailabilityOptions = Array.isArray(options)
    ? { availableDays: options, today }
    : { ...(options ?? {}), today: options && !Array.isArray(options) ? options.today ?? today : today };
  let cursor = from < today ? today : from;
  for (let i = 0; i < 366; i += 1) {
    if (isSelectableDate(cursor, opts)) return cursor;
    cursor = addDaysISO(cursor, 1);
  }
  return today;
}

/**
 * Build time slots between open and close.
 * `includeEnd` includes closeTime itself (for end-time pickers).
 * `reserveHours` keeps enough room after a start slot for minimum duration.
 */
export function buildTimeSlots(
  openTime: string,
  closeTime: string,
  stepMinutes = 30,
  options?: {
    includeEnd?: boolean;
    minTime?: string;
    maxTime?: string;
    reserveHours?: number;
  },
): string[] {
  const open = parseTimeToMinutes(openTime);
  const close = parseTimeToMinutes(closeTime);
  if (close <= open || stepMinutes <= 0) return [];

  const min = options?.minTime ? parseTimeToMinutes(options.minTime) : open;
  const max = options?.maxTime ? parseTimeToMinutes(options.maxTime) : close;
  const includeEnd = options?.includeEnd ?? false;
  const reserve = (options?.reserveHours ?? 0) * 60;
  const hardMax = includeEnd
    ? Math.min(close, max)
    : Math.min(close, max) - Math.max(stepMinutes, reserve);
  const last = hardMax;

  const slots: string[] = [];
  for (let t = Math.max(open, min); t <= last; t += stepMinutes) {
    slots.push(minutesToTime(t));
  }
  return slots;
}

export function pickStepMinutes(minimumDurationHours?: number): number {
  if (minimumDurationHours != null && minimumDurationHours % 1 !== 0) return 30;
  return 30;
}

/** Clamp end so it is at least start + minHours and not after close. */
export function autoEndTime(
  startTime: string,
  minimumDurationHours: number,
  closeTime: string,
): string {
  const minEnd = addHoursToTime(startTime, Math.max(minimumDurationHours || 1, 0.5));
  if (parseTimeToMinutes(minEnd) > parseTimeToMinutes(closeTime)) {
    return closeTime;
  }
  return minEnd;
}

export function ensureEndAfterStart(
  startTime: string,
  endTime: string,
  minimumDurationHours: number,
  closeTime: string,
): string {
  const minEndMinutes =
    parseTimeToMinutes(startTime) + Math.max(minimumDurationHours || 1, 0.5) * 60;
  const endMinutes = parseTimeToMinutes(endTime);
  if (endMinutes < minEndMinutes) {
    return autoEndTime(startTime, minimumDurationHours, closeTime);
  }
  if (endMinutes > parseTimeToMinutes(closeTime)) {
    return closeTime;
  }
  return endTime;
}
