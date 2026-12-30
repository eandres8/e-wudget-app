import {
  addDays as addDaysTo,
  addMonths as addMonthsTo,
  differenceInCalendarDays as diffInCalendarDays,
  format,
  startOfMonth as startOfMonthOf,
  subDays,
} from 'date-fns';
import { es } from 'date-fns/locale/es';

/**
 * Facade over the date library. It is the only file that imports it, so it can be rewritten on
 * top of Temporal once React Native supports it: `Moment` then becomes a Temporal type.
 */
export type Moment = Date;

export interface MomentParts {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
  hours?: number;
  minutes?: number;
}

export function now(): Moment {
  return new Date();
}

/** A local date and time from its parts. */
export function moment(parts: MomentParts): Moment {
  return new Date(parts.year, parts.month - 1, parts.day, parts.hours ?? 0, parts.minutes ?? 0);
}

/** The given local time, `days` days before today. */
export function daysAgo(days: number, time: { hours: number; minutes: number }): Moment {
  const date = subDays(now(), days);
  date.setHours(time.hours, time.minutes, 0, 0);
  return date;
}

/** Whole calendar days from `earlier` to `later`, ignoring the time of day. */
export function differenceInCalendarDays(later: Moment, earlier: Moment): number {
  return diffInCalendarDays(later, earlier);
}

/** `11:30 am`, `8:05 pm`. */
export function formatTime12h(value: Moment): string {
  return format(value, 'h:mm aaa');
}

/** `08 Nov`. */
export function formatDayMonth(value: Moment): string {
  const [day, month] = format(value, 'dd MMM', { locale: es }).replace('.', '').split(' ');
  return `${day} ${month.charAt(0).toUpperCase()}${month.slice(1)}`;
}

/** Midnight on the first day of the month `value` falls in. */
export function startOfMonth(value: Moment): Moment {
  return startOfMonthOf(value);
}

/** The moment `months` months after `value` (before it when negative), clamped to the month's end. */
export function addMonths(value: Moment, months: number): Moment {
  return addMonthsTo(value, months);
}

/** The moment `days` calendar days after `value` (before it when negative), at the same local time. */
export function addDays(value: Moment, days: number): Moment {
  return addDaysTo(value, days);
}

/** The day `value` falls in, at the given local time. */
export function atTime(value: Moment, time: { hours: number; minutes: number }): Moment {
  const date = new Date(value);
  date.setHours(time.hours, time.minutes, 0, 0);
  return date;
}

/** The Spanish month name, capitalised: `Noviembre`. `month` is 1 to 12. */
export function monthName(month: number): string {
  const name = format(moment({ year: 2000, month, day: 1 }), 'LLLL', { locale: es });
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

/** The Spanish month abbreviation, capitalised and without the dot: `Nov`. `month` is 1 to 12. */
export function monthAbbreviation(month: number): string {
  const name = format(moment({ year: 2000, month, day: 1 }), 'LLL', { locale: es }).replace('.', '');
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

/** The `day` of that month, or the month's last day when it has fewer. `month` is 1 to 12. */
export function dayOfMonth(year: number, month: number, day: number): Moment {
  const lastDay = new Date(year, month, 0).getDate();
  return moment({ year, month, day: Math.min(day, lastDay) });
}

/** The first date on or after `from` that falls on `day`, clamped to the month's end. */
export function nextDayOfMonth(day: number, from: Moment): Moment {
  const thisMonth = dayOfMonth(from.getFullYear(), from.getMonth() + 1, day);
  if (diffInCalendarDays(thisMonth, from) >= 0) return thisMonth;
  const next = addMonthsTo(startOfMonthOf(from), 1);
  return dayOfMonth(next.getFullYear(), next.getMonth() + 1, day);
}

/** `05 Dic 2026`. */
export function formatDate(value: Moment): string {
  return `${formatDayMonth(value)} ${value.getFullYear()}`;
}

/** `2026-12-05`: a date without a time, so it stays the same day in any time zone. */
export function toIsoDate(value: Moment): string {
  return format(value, 'yyyy-MM-dd');
}

/** Local midnight of a `2026-12-05` date. */
export function fromIsoDate(value: string): Moment {
  const [year, month, day] = value.split('-').map(Number);
  return moment({ year, month, day });
}
