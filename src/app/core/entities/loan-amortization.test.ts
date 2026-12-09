import { expect, test } from 'vitest';

import { LoanAmortization } from '@src/app/core/entities/loan-amortization.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { formatPercentage } from '@src/app/core/utils/percentage.ts';

const of = (principal: number, term: number, installment: number) =>
  LoanAmortization.of({ principal: Money.of(principal), term }, Money.of(installment));

const amortization = (principal = 20_000_000, term = 40, installment = 620_000): LoanAmortization => {
  const result = of(principal, term, installment);
  if (!result.isOk) throw result.error;
  return result.data;
};

const outlook = (balance: number, loan = amortization()) => {
  const result = loan.outlookFor(Money.of(balance));
  return (
    result && {
      installments: result.installments,
      interest: result.interest.pesos,
      next: result.next && [result.next.interest.pesos, result.next.principal.pesos],
    }
  );
};

test.each([
  ['with interest', amortization(), '1,09 %', '13,94 %'],
  ['without interest', amortization(1_200_000, 12, 100_000), '0,00 %', '0,00 %'],
])('estimates the monthly and annual rate of a loan %s', (_, loan, monthly, annual) => {
  expect(formatPercentage(loan.monthlyRate)).toBe(monthly);
  expect(formatPercentage(loan.annualRate)).toBe(annual);
});

test('a single installment charges the difference as one month of interest', () => {
  expect(amortization(1_000_000, 1, 1_020_000).monthlyRate).toBeCloseTo(0.02, 10);
});

test('answers with what is left of a balance and how the next installment splits', () => {
  expect(outlook(14_200_000)).toEqual({
    installments: 27,
    interest: 2_234_557,
    next: [155_299, 464_701],
  });
});

test('a smaller balance takes fewer installments', () => {
  expect(outlook(10_000_000)!.installments).toBeLessThan(27);
});

test('nothing is left of a balance of zero', () => {
  expect(outlook(0)).toEqual({ installments: 0, interest: 0, next: undefined });
});

test('the last installment pays no more than what is owed', () => {
  expect(outlook(100_000)).toMatchObject({ installments: 1, next: [1_094, 100_000] });
});

test.each([
  [1_000_500, 10],
  [1_002_000, 11],
  [500, 1],
])('without interest, a balance of %s takes %s installments of 100.000', (balance, installments) => {
  expect(outlook(balance, amortization(1_200_000, 12, 100_000))).toMatchObject({ installments, interest: 0 });
});

test('there is no outlook when the installment does not cover the interest', () => {
  expect(outlook(60_000_000)).toBeUndefined();
});

test.each([
  [0, 40, 620_000, 'El valor desembolsado debe ser mayor que cero'],
  [20_000_000, 0, 620_000, 'El plazo debe estar entre 1 y 600 cuotas'],
  [20_000_000, 601, 620_000, 'El plazo debe estar entre 1 y 600 cuotas'],
  [20_000_000, 1.5, 620_000, 'El plazo debe estar entre 1 y 600 cuotas'],
  [20_000_000, 12, 620_000, 'La cuota y el plazo no cubren el valor desembolsado'],
])('refuses %s over %s installments of %s', (principal, term, installment, message) => {
  const result = of(principal, term, installment);

  expect(!result.isOk && result.error.message).toBe(message);
});
