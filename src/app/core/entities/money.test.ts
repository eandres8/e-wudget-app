import { expect, test } from 'vitest';
import { Money } from '@src/app/core/entities/money.ts';

test('groups thousands with commas', () => {
  expect(Money.of(4_850_200).format()).toBe('$4,850,200');
  expect(Money.of(950).format()).toBe('$950');
});

test('signs an amount when asked', () => {
  expect(Money.of(6_200_000).format({ signed: true })).toBe('+$6,200,000');
  expect(Money.of(1_349_800).negate().format()).toBe('-$1,349,800');
});

test('adds without floating point error and rounds to whole pesos', () => {
  expect(Money.of('0.1').plus(Money.of('0.2')).equals(Money.zero)).toBe(true);
  expect(Money.of(1_000).times('0.19').format()).toBe('$190');
  expect(Money.of(999).times('0.5').format()).toBe('$500');
});
