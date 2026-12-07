import { Group } from '@src/app/core/entities/group.ts';
import { MovementCategory } from '@src/app/core/entities/movement-category.ts';

/**
 * The group and category every loan payment is recorded under. They are the system's: neither is
 * stored with the user's groups nor offered when registering a movement by hand.
 */
export const LOAN_GROUP = new Group('system-loan', 'Préstamo', 'Pagos de préstamos', 'account_balance');

export const loanPaymentCategory = new MovementCategory(
  'loan-payment',
  'Préstamos',
  'account_balance',
  'expense',
);

export const RESERVED_GROUP_MESSAGE = 'Ese nombre está reservado para los préstamos';

const plain = (text: string): string =>
  text
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** True for "Préstamo" however it is cased or accented. */
export const isReservedGroupName = (name: string): boolean => plain(name) === plain(LOAN_GROUP.name);
