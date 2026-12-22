import { expect, test } from 'vitest';

import { loanPaymentCategory } from '@src/app/core/constants/loan-payment.ts';
import { movementCategories } from '@src/app/core/constants/movement-categories.ts';

test('the loan category is not one the user can choose', () => {
  expect(movementCategories.some((category) => category.equals(loanPaymentCategory))).toBe(false);
  expect(movementCategories.some((category) => category.label === loanPaymentCategory.label)).toBe(false);
});
