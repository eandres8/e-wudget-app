import { expect, test } from 'vitest';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Period } from '@src/app/core/entities/period.ts';

const november = Period.from(2026, 11);

test('is the month a moment falls in', () => {
  expect(Period.of(moment({ year: 2026, month: 11, day: 30, hours: 23 })).equals(november)).toBe(true);
});

test('steps to the previous and next month, across the year', () => {
  expect(november.previous().label).toBe('Octubre 2026');
  expect(Period.from(2026, 1).previous().label).toBe('Diciembre 2025');
  expect(Period.from(2026, 12).next().label).toBe('Enero 2027');
});

test('spans the range [start, end)', () => {
  expect(november.start.getTime()).toBe(moment({ year: 2026, month: 11, day: 1 }).getTime());
  expect(november.end.getTime()).toBe(moment({ year: 2026, month: 12, day: 1 }).getTime());
  expect(Period.from(2026, 12).end.getTime()).toBe(moment({ year: 2027, month: 1, day: 1 }).getTime());
});

test('is labelled with the Spanish month and the year', () => {
  expect(november.label).toBe('Noviembre 2026');
  expect(november.monthName).toBe('Noviembre');
});

test('compares by value and order', () => {
  expect(november.isCurrent(moment({ year: 2026, month: 11, day: 3 }))).toBe(true);
  expect(november.isCurrent(moment({ year: 2026, month: 10, day: 3 }))).toBe(false);
  expect(november.isBefore(Period.from(2027, 1))).toBe(true);
  expect(november.isAfter(Period.from(2026, 10))).toBe(true);
  expect(november.isAfter(Period.from(2026, 11))).toBe(false);
});
