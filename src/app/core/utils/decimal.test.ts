import { expect, test } from 'vitest';
import { Decimal } from '@src/app/core/utils/decimal.ts';

test('adds without binary floating point error', () => {
  expect(Decimal.of(0.1).plus(Decimal.of(0.2)).toString()).toBe('0.3');
});

test('rounds half away from zero', () => {
  expect(Decimal.of('2.5').round().toString()).toBe('3');
  expect(Decimal.of('-2.5').round().toString()).toBe('-3');
  expect(Decimal.of('1.005').round(2).toString()).toBe('1.01');
});

test('compares and reports its sign', () => {
  expect(Decimal.of(2).compareTo(Decimal.of(3))).toBeLessThan(0);
  expect(Decimal.of('1.0').equals(Decimal.of(1))).toBe(true);
  expect(Decimal.of(-1).isNegative()).toBe(true);
  expect(Decimal.zero.isZero()).toBe(true);
  expect(Decimal.zero.isPositive()).toBe(false);
});

test('prints plain notation with fixed places', () => {
  expect(Decimal.of(1e21).toFixed(0)).toBe('1000000000000000000000');
  expect(Decimal.of(5).toFixed(2)).toBe('5.00');
});
