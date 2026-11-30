import { expect, test } from 'vitest';
import { MOCK_LOANS, findMockLoan } from '@src/app/ui/loans/viewmodel/loans.mock.ts';

test('finds every loan by its id', () => {
  for (const loan of MOCK_LOANS) expect(findMockLoan(loan.id)).toBe(loan);
});

test('returns undefined for an unknown id', () => {
  expect(findMockLoan('no-existe')).toBeUndefined();
});

test('keeps the three payment states represented', () => {
  expect(MOCK_LOANS.map((loan) => loan.status)).toEqual(['current', 'pending', 'overdue']);
});

test('keeps the payments and the pending installment of the template', () => {
  expect(MOCK_LOANS.map((loan) => [loan.payments.length, loan.nextInstallment?.number])).toEqual([
    [4, 13],
    [3, 18],
    [2, 8],
  ]);
});
