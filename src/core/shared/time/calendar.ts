import {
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
