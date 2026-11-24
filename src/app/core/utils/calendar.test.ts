import { expect, test } from 'vitest';
import {
  addMonths,
  daysAgo,
  differenceInCalendarDays,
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
