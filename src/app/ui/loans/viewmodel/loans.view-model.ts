import { Injectable, computed, inject, signal } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { Money } from '@src/app/core/entities/money.ts';
import type { LoanRow } from '@src/app/shared/organisms/loan-list/loan-list.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { MOCK_LOANS, type MockLoan } from '@src/app/ui/loans/viewmodel/loans.mock.ts';

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

/** What the loans view shows: the rows, and the totals of the summary card. */
@Injectable()
export class LoansViewModel {
  readonly form = inject(LoanFormViewModel);
  private readonly navigation = inject(NativeNavigation);

  readonly loans = signal<readonly MockLoan[]>(MOCK_LOANS);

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

  /** Pushes the detail of a loan over the tabs. */
  open(id: string): void {
    void this.navigation.push(['/loan', id]);
  }
}
