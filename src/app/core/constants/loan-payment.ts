import { MovementCategory } from '@src/app/core/entities/movement-category.ts';

/** The category every loan payment is recorded under. It is the system's: not offered when registering by hand. */
export const loanPaymentCategory = new MovementCategory(
  'loan-payment',
  'Préstamos',
  'account_balance',
  'expense',
);
