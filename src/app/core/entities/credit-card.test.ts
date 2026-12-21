import { expect, test } from 'vitest';

import { CreditCard, type CreditCardTerms } from '@src/app/core/entities/credit-card.ts';
import { CardAccount } from '@src/app/core/entities/card-account.ts';
import { CreditLine } from '@src/app/core/entities/credit-line.ts';
import { Money } from '@src/app/core/entities/money.ts';

const at = new Date(2026, 11, 15);

const terms = (changes: Partial<CreditCardTerms> = {}): CreditCardTerms => ({
  name: 'Bancolombia Black',
  network: 'visa',
  last4: '4821',
  limit: Money.of(8_000_000),
  manualBalance: Money.of(2_450_000),
  cutoffDay: 15,
  dueDay: 2,
  ...changes,
});

const card = (changes: Partial<CreditCardTerms> = {}): CreditCard => {
  const result = CreditCard.register(terms(changes), 'c1', at);
  if (!result.isOk) throw result.error;
  return result.data;
};

test('registers a valid card with its available limit', () => {
  const registered = card();

  expect([registered.id, registered.name, registered.network, registered.last4]).toEqual([
    'c1',
    'Bancolombia Black',
    'visa',
    '4821',
  ]);
  expect([registered.cutoffDay, registered.dueDay, registered.createdAt]).toEqual([15, 2, at]);
  expect(registered.manualBalance.pesos).toBe(2_450_000);
});

test('trims the name', () => {
  expect(card({ name: '  Nu  ' }).name).toBe('Nu');
});

test('keeps the leading zeros of the last digits', () => {
  expect(card({ last4: '0042' }).last4).toBe('0042');
});

test.each([
  ['a blank name', { name: '   ' }],
  ['an unknown network', { network: 'diners' as never }],
  ['fewer than 4 digits', { last4: '12' }],
  ['letters in the digits', { last4: '12a4' }],
  ['more than 4 digits', { last4: '12345' }],
  ['a zero limit', { limit: Money.zero }],
  ['a negative balance', { manualBalance: Money.of(-1) }],
  ['a cutoff day of 32', { cutoffDay: 32 }],
  ['a cutoff day of 0', { cutoffDay: 0 }],
  ['a due day of 0', { dueDay: 0 }],
  ['a fractional due day', { dueDay: 1.5 }],
  ['a missing due day', { dueDay: Number.NaN }],
])('refuses %s', (_, changes) => {
  expect(CreditCard.register(terms(changes as Partial<CreditCardTerms>), 'c1', at).isOk).toBe(false);
});

test('accepts the limits of the day range', () => {
  expect(CreditCard.register(terms({ cutoffDay: 1, dueDay: 31 }), 'c1', at).isOk).toBe(true);
});

const account = (changes: Partial<CreditCardTerms>): CardAccount => CardAccount.of(card(changes), [], at);

test('updates the terms and keeps the identity and the creation date', () => {
  const updated = card().update(terms({ name: '  Nu  ', limit: Money.of(10_000_000) }));

  if (!updated.isOk) throw updated.error;
  expect([updated.data.id, updated.data.createdAt, updated.data.name, updated.data.limit.pesos]).toEqual([
    'c1',
    at,
    'Nu',
    10_000_000,
  ]);
});

test.each([
  ['a blank name', { name: '   ' }],
  ['a zero limit', { limit: Money.zero }],
  ['a negative balance', { manualBalance: Money.of(-1) }],
  ['a cutoff day of 32', { cutoffDay: 32 }],
  ['a due day of 0', { dueDay: 0 }],
  ['letters in the digits', { last4: '12a4' }],
  ['an unknown network', { network: 'diners' as never }],
])('refuses to update with %s', (_, changes) => {
  expect(card().update(terms(changes as Partial<CreditCardTerms>)).isOk).toBe(false);
});

test('adds up a list of accounts', () => {
  const line = CreditLine.of([
    account({ manualBalance: Money.of(2_450_000), limit: Money.of(8_000_000) }),
    account({ manualBalance: Money.of(1_180_000), limit: Money.of(6_000_000) }),
    account({ manualBalance: Money.of(660_000), limit: Money.of(4_000_000) }),
  ]);

  expect([line.count, line.used.pesos, line.available.pesos, line.limit.pesos, line.usagePercent]).toEqual([
    3, 4_290_000, 13_710_000, 18_000_000, 24,
  ]);
});

test('the total available stops at zero and the usage at 100 %', () => {
  const line = CreditLine.of([account({ manualBalance: Money.of(9_000_000), limit: Money.of(8_000_000) })]);

  expect([line.available.pesos, line.usagePercent]).toEqual([0, 100]);
});

test('an empty list adds up to nothing', () => {
  const line = CreditLine.of([]);

  expect([line.count, line.used.pesos, line.available.pesos, line.limit.pesos, line.usagePercent]).toEqual([
    0, 0, 0, 0, 0,
  ]);
});
