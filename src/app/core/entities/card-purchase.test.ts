import { describe, expect, test } from 'vitest';

import { CardPurchase, type CardPurchaseTerms } from '@src/app/core/entities/card-purchase.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const day = (year: number, month: number, d: number) => moment({ year, month, day: d });

const terms = (changes: Partial<CardPurchaseTerms> = {}): CardPurchaseTerms => ({
  description: 'MacBook Air M3',
  installments: 12,
  total: Money.of(4_560_000),
  ...changes,
});

const purchase = (bought = day(2026, 6, 12), changes: Partial<CardPurchaseTerms> = {}): CardPurchase => {
  const result = CardPurchase.register(terms(changes), 'p1', 'c1', bought);
  if (!result.isOk) throw result.error;
  return result.data;
};

describe('registering', () => {
  test('keeps the card, the date and trims the description', () => {
    const made = purchase(day(2026, 6, 12), { description: '  Avianca ' });

    expect([made.id, made.cardId, made.description, made.purchasedAt]).toEqual([
      'p1',
      'c1',
      'Avianca',
      day(2026, 6, 12),
    ]);
  });

  test.each([
    ['a blank description', { description: '  ' }],
    ['zero installments', { installments: 0 }],
    ['fractional installments', { installments: 2.5 }],
    ['missing installments', { installments: Number.NaN }],
    ['a zero total', { total: Money.zero }],
  ])('refuses %s', (_, changes) => {
    expect(CardPurchase.register(terms(changes), 'p1', 'c1', day(2026, 6, 12)).isOk).toBe(false);
    expect(purchase().update(terms(changes)).isOk).toBe(false);
  });

  test('an update keeps the date and the identity', () => {
    const updated = purchase().update(terms({ installments: 24 }));

    if (!updated.isOk) throw updated.error;
    expect([updated.data.id, updated.data.purchasedAt, updated.data.installments]).toEqual([
      'p1',
      day(2026, 6, 12),
      24,
    ]);
  });
});

describe('billing', () => {
  test('a purchase before the cutoff is billed from that month', () => {
    const made = purchase(day(2026, 6, 12));

    expect(made.billedInstallments(15, day(2026, 11, 20))).toBe(6);
    expect(made.currentInstallment(15, day(2026, 11, 20))).toBe(7);
  });

  test('a purchase after the cutoff is billed from the next month', () => {
    const made = purchase(day(2026, 6, 16));

    expect(made.billedInstallments(15, day(2026, 11, 20))).toBe(5);
    expect(made.currentInstallment(15, day(2026, 11, 20))).toBe(6);
  });

  test('a purchase made today has nothing billed and is on the first installment', () => {
    const made = purchase(day(2026, 12, 10));

    expect([made.billedInstallments(15, day(2026, 12, 10)), made.currentInstallment(15, day(2026, 12, 10))]).toEqual([
      0, 1,
    ]);
  });

  test('the cutoff day itself counts as billed', () => {
    const made = purchase(day(2026, 6, 12));

    expect(made.billedInstallments(15, day(2026, 6, 14))).toBe(0);
    expect(made.billedInstallments(15, day(2026, 6, 15))).toBe(1);
  });

  test('a cutoff of 31 falls on the last day of a short month', () => {
    const made = purchase(day(2026, 1, 31), { installments: 3 });

    expect(made.billedInstallments(31, day(2026, 2, 27))).toBe(1);
    expect(made.billedInstallments(31, day(2026, 2, 28))).toBe(2);
  });

  test('the current installment stops at the total', () => {
    const made = purchase(day(2025, 1, 1), { installments: 3 });

    expect([made.billedInstallments(15, day(2026, 11, 20)), made.currentInstallment(15, day(2026, 11, 20))]).toEqual([
      3, 3,
    ]);
  });

  test('a new cutoff day recalculates the progress', () => {
    const made = purchase(day(2026, 6, 12));

    expect(made.billedInstallments(25, day(2026, 11, 20))).toBe(5);
  });
});

describe('what is owed', () => {
  test('the installment is the total over the installments', () => {
    expect(purchase().installmentAmount.pesos).toBe(380_000);
  });

  test('the pending is the total minus the billed installments', () => {
    expect(purchase().pending(15, day(2026, 11, 20)).pesos).toBe(2_280_000);
  });

  test('changing the installments recalculates it', () => {
    const edited = purchase().update(terms({ installments: 24 }));

    if (!edited.isOk) throw edited.error;
    expect(edited.data.installmentAmount.pesos).toBe(190_000);
    expect(edited.data.pending(15, day(2026, 11, 20)).pesos).toBe(3_420_000);
  });

  test('a rounded installment leaves no remainder once all are billed', () => {
    const made = purchase(day(2026, 1, 1), { total: Money.of(100_000), installments: 3 });

    expect(made.pending(15, day(2026, 3, 20)).pesos).toBe(0);
    expect(made.pending(15, day(2026, 2, 20)).pesos).toBe(33_334);
  });

  test('a finished purchase is paid and owes nothing', () => {
    const made = purchase(day(2025, 1, 1), { installments: 3 });

    expect([made.isPaid(15, day(2026, 11, 20)), made.pending(15, day(2026, 11, 20)).pesos]).toEqual([true, 0]);
    expect(purchase().isPaid(15, day(2026, 11, 20))).toBe(false);
  });
});
