import { expect, test } from 'vitest';
import { Money } from '@src/app/core/entities/money.ts';
import { ServicePaymentEstimate } from '@src/app/core/entities/service-payment-estimate.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const paid = (year: number, month: number, day: number, pesos: number) => ({
  paidAt: moment({ year, month, day }),
  amount: Money.of(pesos),
});

const estimate = (...payments: ReturnType<typeof paid>[]) => {
  const result = ServicePaymentEstimate.from(payments);
  if (!result.isOk) throw result.error;
  return result.data;
};

test('averages three months and is due one month after the last payment', () => {
  const next = estimate(paid(2026, 9, 22, 165_000), paid(2026, 11, 24, 190_200), paid(2026, 10, 23, 180_000));

  expect(next.amount.pesos).toBe(178_400);
  expect(next.dueDate).toEqual(moment({ year: 2026, month: 12, day: 24 }));
});

test('only the three latest months with payments count', () => {
  const next = estimate(
    paid(2026, 6, 1, 900_000),
    paid(2026, 8, 1, 10_000),
    paid(2026, 9, 1, 20_000),
    paid(2026, 11, 1, 30_000),
  );

  expect(next.amount.pesos).toBe(20_000);
});

test('adds up the payments of one month', () => {
  expect(estimate(paid(2026, 11, 3, 50_000), paid(2026, 11, 18, 30_000)).amount.pesos).toBe(80_000);
});

test('rounds to whole pesos', () => {
  expect(estimate(paid(2026, 10, 1, 100), paid(2026, 11, 1, 101)).amount.pesos).toBe(101);
});

test('stays at the end of a shorter month', () => {
  expect(estimate(paid(2027, 1, 31, 1_000)).dueDate).toEqual(moment({ year: 2027, month: 2, day: 28 }));
});

test('has nothing to estimate without payments', () => {
  expect(ServicePaymentEstimate.from([]).isOk).toBe(false);
});
