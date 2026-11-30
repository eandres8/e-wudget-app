import { Money } from '@src/app/core/entities/money.ts';
import type { LoanStatus } from '@src/app/shared/molecules/loan-card/loan-card.ts';

/** A payment already made, as the detail shows it: the date arrives formatted. */
export interface MockPayment {
  readonly number: number;
  readonly date: string;
  readonly amount: Money;
}

/** The installment still to pay; the due date arrives formatted. */
export interface MockInstallment {
  readonly number: number;
  readonly due: string;
  readonly amount: Money;
}

/** A loan as this stage knows it: fixed demo data to try the views, not yet a domain entity. */
export interface MockLoan {
  readonly id: string;
  readonly bank: string;
  readonly label: string;
  readonly pending: Money;
  readonly installment: Money;
  readonly status: LoanStatus;
  readonly nextInstallment?: MockInstallment;
  /** Newest first. */
  readonly payments: readonly MockPayment[];
}

/**
 * One loan in each state, with the figures of the design templates. Both the list and the detail
 * read from here; it goes away when the loan domain is modelled.
 */
export const MOCK_LOANS: readonly MockLoan[] = [
  {
    id: 'bancolombia',
    bank: 'Bancolombia',
    label: 'Crédito de libre inversión',
    pending: Money.of(14_200_000),
    installment: Money.of(620_000),
    status: 'current',
    nextInstallment: { number: 13, due: '05 Dic 2026', amount: Money.of(620_000) },
    payments: [
      { number: 12, date: '05 Nov 2026', amount: Money.of(620_000) },
      { number: 11, date: '05 Oct 2026', amount: Money.of(620_000) },
      { number: 10, date: '05 Sep 2026', amount: Money.of(620_000) },
      { number: 9, date: '05 Ago 2026', amount: Money.of(620_000) },
    ],
  },
  {
    id: 'davivienda',
    bank: 'Davivienda',
    label: 'Crédito vehículo',
    pending: Money.of(7_850_000),
    installment: Money.of(340_000),
    status: 'pending',
    nextInstallment: { number: 18, due: '12 Dic 2026', amount: Money.of(340_000) },
    payments: [
      { number: 17, date: '12 Nov 2026', amount: Money.of(340_000) },
      { number: 16, date: '12 Oct 2026', amount: Money.of(340_000) },
      { number: 15, date: '12 Sep 2026', amount: Money.of(340_000) },
    ],
  },
  {
    id: 'bogota',
    bank: 'Banco de Bogotá',
    label: 'Préstamo personal',
    pending: Money.of(2_600_000),
    installment: Money.of(160_000),
    status: 'overdue',
    nextInstallment: { number: 8, due: '28 Nov 2026', amount: Money.of(160_000) },
    payments: [
      { number: 7, date: '28 Oct 2026', amount: Money.of(160_000) },
      { number: 6, date: '28 Sep 2026', amount: Money.of(160_000) },
    ],
  },
];

/** The loan with that id, or `undefined` when there is none. */
export const findMockLoan = (id: string): MockLoan | undefined =>
  MOCK_LOANS.find((loan) => loan.id === id);
