import { expect, test } from 'vitest';
import {
  addDays,
  addMonths,
  atTime,
  dayOfMonth,
  daysAgo,
  differenceInCalendarDays,
  formatDate,
  fromIsoDate,
  nextDayOfMonth,
  toIsoDate,
  formatDayMonth,
  formatTime12h,
  moment,
  monthAbbreviation,
  monthName,
  now,
} from '@src/app/core/utils/calendar.ts';

test('counts calendar days regardless of the time of day', () => {
  const late = moment({ year: 2026, month: 11, day: 11, hours: 0, minutes: 5 });
  const early = moment({ year: 2026, month: 11, day: 10, hours: 23, minutes: 55 });
  expect(differenceInCalendarDays(late, early)).toBe(1);
});

test('formats the time on a 12 hour clock', () => {
  expect(formatTime12h(moment({ year: 2026, month: 11, day: 11, hours: 11, minutes: 30 }))).toBe('11:30 am');
  expect(formatTime12h(moment({ year: 2026, month: 11, day: 11, hours: 20, minutes: 5 }))).toBe('8:05 pm');
  expect(formatTime12h(moment({ year: 2026, month: 11, day: 11, hours: 0, minutes: 0 }))).toBe('12:00 am');
});

test('formats the day and the Spanish month', () => {
  expect(formatDayMonth(moment({ year: 2026, month: 11, day: 8 }))).toBe('08 Nov');
  expect(formatDayMonth(moment({ year: 2026, month: 1, day: 3 }))).toBe('03 Ene');
});

test('goes back whole days at a given time', () => {
  const value = daysAgo(2, { hours: 9, minutes: 20 });
  expect(differenceInCalendarDays(now(), value)).toBe(2);
  expect(formatTime12h(value)).toBe('9:20 am');
});

test('moves a whole number of months, across years', () => {
  const next = addMonths(moment({ year: 2026, month: 12, day: 1 }), 1);
  expect([next.getFullYear(), next.getMonth()]).toEqual([2027, 0]);
  const previous = addMonths(moment({ year: 2026, month: 1, day: 1 }), -1);
  expect([previous.getFullYear(), previous.getMonth()]).toEqual([2025, 11]);
});

test('names the Spanish months', () => {
  expect(monthName(11)).toBe('Noviembre');
  expect(monthName(3)).toBe('Marzo');
  expect(monthAbbreviation(3)).toBe('Mar');
  expect(monthAbbreviation(9)).toBe('Sep');
});

test('the next day of the month counts today', () => {
  const today = moment({ year: 2026, month: 12, day: 7, hours: 18 });

  expect(toIsoDate(nextDayOfMonth(12, today))).toBe('2026-12-12');
  expect(toIsoDate(nextDayOfMonth(7, today))).toBe('2026-12-07');
});

test('a day already gone moves to next month, across the year', () => {
  expect(toIsoDate(nextDayOfMonth(5, moment({ year: 2026, month: 12, day: 7 })))).toBe('2027-01-05');
});

test('a month without that day ends on its last one', () => {
  expect(toIsoDate(dayOfMonth(2027, 2, 31))).toBe('2027-02-28');
  expect(toIsoDate(dayOfMonth(2028, 2, 30))).toBe('2028-02-29');
  expect(toIsoDate(nextDayOfMonth(31, moment({ year: 2027, month: 2, day: 28 })))).toBe('2027-02-28');
});

test('formats a full date and round-trips the plain one', () => {
  expect(formatDate(moment({ year: 2026, month: 12, day: 5 }))).toBe('05 Dic 2026');
  expect(toIsoDate(fromIsoDate('2027-01-31'))).toBe('2027-01-31');
});

test('moves whole days across the month and the year, keeping the time', () => {
  const eve = moment({ year: 2026, month: 12, day: 31, hours: 9 });

  expect(addDays(eve, 1)).toEqual(moment({ year: 2027, month: 1, day: 1, hours: 9 }));
  expect(addDays(moment({ year: 2027, month: 3, day: 1 }), -1)).toEqual(moment({ year: 2027, month: 2, day: 28 }));
});

test('sets the time of a day without touching the one given', () => {
  const value = moment({ year: 2026, month: 12, day: 31, hours: 23, minutes: 59 });

  expect(atTime(value, { hours: 9, minutes: 0 })).toEqual(moment({ year: 2026, month: 12, day: 31, hours: 9 }));
  expect(value.getHours()).toBe(23);
});
