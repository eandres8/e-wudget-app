import { Injectable, computed, inject, signal } from '@angular/core';
import { Money } from '@src/app/core/entities/money.ts';
import type { LoanStatus } from '@src/app/shared/molecules/loan-card/loan-card.ts';
import type { LoanRow } from '@src/app/shared/organisms/loan-list/loan-list.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

/** A loan as this stage knows it: fixed sample data to try the view, not yet a domain entity. */
export interface SampleLoan {
  readonly id: string;
  readonly bank: string;
  readonly label: string;
  readonly pending: Money;
  readonly installment: Money;
  readonly status: LoanStatus;
}

/** One loan in each state, with the figures of the design template. */
export const SAMPLE_LOANS: readonly SampleLoan[] = [
  {
    id: 'bancolombia',
    bank: 'Bancolombia',
    label: 'Crédito de libre inversión',
    pending: Money.of(14_200_000),
    installment: Money.of(620_000),
    status: 'current',
  },
  {
    id: 'davivienda',
    bank: 'Davivienda',
    label: 'Crédito vehículo',
    pending: Money.of(7_850_000),
    installment: Money.of(340_000),
    status: 'pending',
  },
  {
    id: 'bogota',
    bank: 'Banco de Bogotá',
    label: 'Préstamo personal',
    pending: Money.of(2_600_000),
    installment: Money.of(160_000),
    status: 'overdue',
  },
];

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

/** What the loans view shows: the rows, and the totals of the summary card. */
@Injectable()
export class LoansViewModel {
  readonly form = inject(LoanFormViewModel);

  readonly loans = signal<readonly SampleLoan[]>(SAMPLE_LOANS);

  readonly rows = computed<readonly LoanRow[]>(() =>
    this.loans().map(({ id, bank, label, pending, installment, status }) => ({
      id,
      bank,
      label,
      pending: pending.format(),
      installment: installment.format(),
      status,
    })),
  );

  readonly pendingTotal = computed(() =>
    this.loans().reduce((sum, loan) => sum.plus(loan.pending), Money.zero).format(),
  );
  readonly installmentTotal = computed(() =>
    this.loans().reduce((sum, loan) => sum.plus(loan.installment), Money.zero).format(),
  );
  readonly activeLabel = computed(() => plural(this.loans().length, 'activo', 'activos'));
  readonly entitiesLabel = computed(() => plural(this.loans().length, 'banco', 'bancos'));
}
