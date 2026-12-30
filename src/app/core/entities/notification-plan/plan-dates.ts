import { addDays, addMonths, atTime, dayOfMonth, startOfMonth, toIsoDate, type Moment } from '@src/app/core/utils/calendar.ts';

const REMINDER_TIME = { hours: 9, minutes: 0 };

/** The reminders of a fact: at 9:00 am, each of `daysBefore` days ahead of it. */
export const remindersOf = (eventOn: Moment, daysBefore: readonly number[]): readonly Moment[] =>
  daysBefore.map((days) => atTime(addDays(eventOn, -days), REMINDER_TIME));

/** `2026-12`: ids name the month, so moving the day updates a notification instead of adding one. */
export const monthKey = (value: Moment): string => toIsoDate(value).slice(0, 7);

/** That day of every month from the one of `from` to the one of `to`. */
export function monthlyDates(day: number, from: Moment, to: Moment): readonly Moment[] {
  const dates: Moment[] = [];
  for (let month = startOfMonth(from); month <= to; month = addMonths(month, 1)) {
    dates.push(dayOfMonth(month.getFullYear(), month.getMonth() + 1, day));
  }
  return dates;
}
