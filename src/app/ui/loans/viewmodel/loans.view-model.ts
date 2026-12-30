import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import type { Loan } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import type { LoanRow } from '@src/app/shared/organisms/loan-list/loan-list.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

const total = (amounts: readonly Money[]): string =>
  amounts.reduce((sum, amount) => sum.plus(amount), Money.zero).format();

const toRow = (loan: Loan): LoanRow => ({
  id: loan.id,
  bank: loan.bank,
  label: loan.label,
  pending: loan.pending.format(),
  installment: loan.installment.format(),
  status: loan.statusOn(now()),
});

/** What the loans view shows: the open and closed rows, and the totals of the open ones. */
@Injectable()
export class LoansViewModel {
  readonly form = inject(LoanFormViewModel);
  private readonly navigation = inject(NativeNavigation);
  private readonly service = inject(LoanService);
  private readonly generation = inject(DatabaseGeneration);

  /** The bell shows its dot. */
  readonly hasUnread = inject(NotificationService).hasUnread;
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  private readonly loans = signal<readonly Loan[]>([]);
  private readonly active = computed(() => this.loans().filter((loan) => !loan.isClosed));

  readonly rows = computed<readonly LoanRow[]>(() => this.active().map(toRow));
  /** The latest closed first. */
  readonly closedRows = computed<readonly LoanRow[]>(() =>
    this.loans()
      .filter((loan) => loan.isClosed)
      .sort((a, b) => b.closedOn!.getTime() - a.closedOn!.getTime())
      .map(toRow),
  );

  readonly pendingTotal = computed(() => total(this.active().map((loan) => loan.pending)));
  /** A loan already paid off asks for no more installments. */
  readonly installmentTotal = computed(() =>
    total(this.active().filter((loan) => loan.pending.isPositive).map((loan) => loan.installment)),
  );
  readonly activeLabel = computed(() => plural(this.active().length, 'activo', 'activos'));
  readonly entitiesLabel = computed(() => {
    const banks = new Set(this.active().map((loan) => loan.bank.toLowerCase()));
    return plural(banks.size, 'banco', 'bancos');
  });

  /** Only the answer to the latest read is kept. */
  private reads = 0;

  constructor() {
    // This view stays alive under the pushed detail: it reads again after any change.
    effect(() => {
      this.service.revision();
      this.generation.value();
      untracked(() => void this.load());
    });
  }

  /** Pushes the detail of a loan over the tabs. */
  open(id: string): void {
    void this.navigation.push(['/loan', id]);
  }

  /** Pushes the notifications over the tabs. */
  openNotifications(): void {
    void this.navigation.push(['/notificaciones']);
  }

  private async load(): Promise<void> {
    const read = ++this.reads;
    const loans = await this.service.loans();
    if (read !== this.reads) return;

    if (loans.isOk) this.loans.set(loans.data);
    this.status.set(loans.isOk ? 'ready' : 'error');
  }
}
