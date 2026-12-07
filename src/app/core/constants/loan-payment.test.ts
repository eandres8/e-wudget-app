import { expect, test } from 'vitest';

import {
  LOAN_GROUP,
  isReservedGroupName,
  loanPaymentCategory,
} from '@src/app/core/constants/loan-payment.ts';
import { movementCategories } from '@src/app/core/constants/movement-categories.ts';

test('the loan category is not one the user can choose', () => {
  expect(movementCategories.some((category) => category.equals(loanPaymentCategory))).toBe(false);
  expect(movementCategories.some((category) => category.label === loanPaymentCategory.label)).toBe(false);
});

test.each(['Préstamo', 'prestamo', '  PRÉSTAMO '])('"%s" is reserved', (name) => {
  expect(isReservedGroupName(name)).toBe(true);
});

test('other names are free', () => {
  expect(isReservedGroupName('Préstamos')).toBe(false);
  expect(LOAN_GROUP.name).toBe('Préstamo');
});
