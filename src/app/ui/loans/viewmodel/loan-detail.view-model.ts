import { PlatformLocation } from '@angular/common';
import { Injectable, computed, effect, inject, signal, untracked, type WritableSignal } from '@angular/core';
import { NativeNavigation, type NativePlatformLocation } from '@ng-native/router';
import { Money } from '@src/app/core/entities/money.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LoanService, type LoanWithPayments } from '@src/app/core/services/loan/loan.service.ts';
import { formatDate, now } from '@src/app/core/utils/calendar.ts';
import { formatPercentage } from '@src/app/core/utils/percentage.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';
import type { ConfirmDetail } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';
import type { ProjectionView } from '@src/app/shared/organisms/loan-projection/loan-projection.ts';
import type { PaymentRow } from '@src/app/shared/organisms/payment-history/payment-history.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

/** The installment to pay, as the detail draws it. */
export interface InstallmentView {
  readonly title: string;
  readonly due: string;
  readonly amount: string;
}

const paymentCount = (count: number): string => `${count} ${count === 1 ? 'pago' : 'pagos'}`;

/** What the loan detail shows and does: pay the installment, edit, close and delete the loan. */
@Injectable()
export class LoanDetailViewModel {
  readonly form = inject(LoanFormViewModel);
  private readonly service = inject(LoanService);
  private readonly generation = inject(DatabaseGeneration);
  private readonly navigation = inject(NativeNavigation);
  private readonly location = inject(PlatformLocation) as NativePlatformLocation;

  /** The route's `id`, set by the page. */
  readonly id = signal('');
  readonly status = signal<'loading' | 'ready' | 'missing' | 'error'>('loading');
  private readonly record = signal<LoanWithPayments | undefined>(undefined);

  /** A payment, close or deletion is being saved. */
  readonly busy = signal(false);
  readonly paying = signal(false);
  readonly balance = signal('');
  readonly paymentError = signal('');
  readonly closing = signal(false);
  readonly closeError = signal('');
  readonly removing = signal(false);
  readonly removeError = signal('');

  readonly loan = computed(() => this.record()?.loan);
  readonly loanStatus = computed(() => this.loan()?.statusOn(now()) ?? 'current');
  readonly editable = computed(() => this.loan()?.isClosed === false);
  readonly pending = computed(() => this.loan()?.pending.format() ?? '');
  readonly installment = computed(() => this.loan()?.installment.format() ?? '');

  readonly nextInstallment = computed<InstallmentView | undefined>(() => {
    const loan = this.loan();
    if (!loan?.hasPendingInstallment) return undefined;
    return {
      title: `Cuota #${loan.nextInstallment}`,
      due: formatDate(loan.nextDueOn),
      amount: loan.installment.format(),
    };
  });

  /** Undefined while the loan lacks the data to estimate it, or once it is closed. */
  readonly projection = computed<ProjectionView | undefined>(() => {
    const projection = this.loan()?.projection();
    if (!projection) return undefined;
    const { monthlyRate, annualRate, outlook } = projection;
    return {
      monthlyRate: formatPercentage(monthlyRate),
      annualRate: formatPercentage(annualRate),
      outlook: outlook && {
        installments: String(outlook.installments),
        interest: outlook.interest.format(),
        next: outlook.next && {
          interest: outlook.next.interest.format(),
          principal: outlook.next.principal.format(),
        },
      },
    };
  });

  readonly payments = computed<readonly PaymentRow[]>(() =>
    (this.record()?.payments ?? []).map(({ installmentNumber, paidAt, amount }) => ({
      title: `Cuota #${installmentNumber}`,
      date: formatDate(paidAt),
      amount: amount.format(),
    })),
  );

  readonly closeMessage = computed(
    () => `¿Cerrar el préstamo de ${this.loan()?.bank ?? ''}? Sus pagos se conservan y no se puede reabrir.`,
  );
  readonly closeDetails = computed<readonly ConfirmDetail[]>(() => [
    { label: 'Saldo pendiente', value: this.pending() },
    { label: 'Pagos que se conservan', value: paymentCount(this.payments().length) },
  ]);

  readonly removeMessage = computed(() => {
    const message = `¿Eliminar el préstamo de ${this.loan()?.bank ?? ''}? Esta acción no se puede deshacer.`;
    return this.payments().length > 0 ? `${message} Los saldos de los meses de esos pagos van a cambiar.` : message;
  });
  readonly removeDetails = computed<readonly ConfirmDetail[]>(() => {
    const loan = this.loan();
    if (!loan) return [];
    const payments = this.record()?.payments ?? [];
    const paid = payments.reduce((sum, payment) => sum.plus(payment.amount), Money.zero);
    return [
      { label: 'Banco', value: loan.bank },
      ...(loan.label ? [{ label: 'Label', value: loan.label }] : []),
      { label: 'Saldo pendiente', value: this.pending() },
      { label: 'Pagos que se borrarán', value: paymentCount(payments.length) },
      { label: 'Total de esos pagos', value: paid.format() },
    ];
  });

  /** Only the answer to the latest read is kept. */
  private reads = 0;
  /** Set once the loan was closed or deleted here: the screen is on its way out. */
  private leaving = false;

  constructor() {
    effect(() => {
      this.id();
      this.service.revision();
      this.generation.value();
      untracked(() => void this.load());
    });
  }

  openEdit(): void {
    const loan = this.loan();
    if (loan && !loan.isClosed) this.form.edit(loan);
  }

  /** Suggests the balance minus the installment, never below zero. */
  openPayment(): void {
    const loan = this.loan();
    if (!loan?.hasPendingInstallment) return;
    const left = loan.pending.minus(loan.installment);
    this.balance.set(String(left.isPositive ? left.pesos : 0));
    this.paymentError.set('');
    this.paying.set(true);
  }

  closePayment(): void {
    if (!this.busy()) this.paying.set(false);
  }

  async confirmPayment(): Promise<void> {
    if (!this.paying()) return;
    await this.run(
      () => this.service.pay(this.id(), this.balance()),
      this.paymentError,
      async () => {
        await this.load();
        this.paying.set(false);
      },
    );
  }

  openClose(): void {
    if (!this.editable()) return;
    this.closeError.set('');
    this.closing.set(true);
  }

  closeClose(): void {
    if (!this.busy()) this.closing.set(false);
  }

  async confirmClose(): Promise<void> {
    if (!this.closing()) return;
    await this.run(() => this.leave(() => this.service.close(this.id())), this.closeError, () => {
      this.closing.set(false);
      this.back();
    });
  }

  openRemove(): void {
    if (!this.loan()) return;
    this.removeError.set('');
    this.removing.set(true);
  }

  closeRemove(): void {
    if (!this.busy()) this.removing.set(false);
  }

  async confirmRemove(): Promise<void> {
    if (!this.removing()) return;
    await this.run(() => this.leave(() => this.service.remove(this.id())), this.removeError, () => {
      this.removing.set(false);
      this.back();
    });
  }

  /**
   * Back to where the page was opened from. When it is the first entry of the history, as after
   * a deep link, there is nothing behind it, so it replaces the stack with the loans list.
   */
  back(): void {
    if (this.location.ɵurlAt(-1) === null) void this.navigation.reset('/prestamos');
    else this.navigation.back();
  }

  /** One write at a time: a second press while saving does nothing. */
  private async run<T>(
    write: () => Promise<Result<T>>,
    error: WritableSignal<string>,
    done: () => void | Promise<void>,
  ): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    error.set('');
    const result = await write();
    if (result.isOk) await done();
    else error.set(result.error.message);
    this.busy.set(false);
  }

  /** Runs a write after which the loan is not shown again, so the screen does not read it back. */
  private async leave<T>(write: () => Promise<Result<T>>): Promise<Result<T>> {
    this.leaving = true;
    const result = await write();
    this.leaving = result.isOk;
    return result;
  }

  private async load(): Promise<void> {
    const id = this.id();
    if (!id || this.leaving) return;
    if (this.loan()?.id !== id) {
      this.record.set(undefined);
      this.status.set('loading');
    }

    const read = ++this.reads;
    const found = await this.service.loan(id);
    if (read !== this.reads || this.leaving) return;

    this.record.set(found.isOk ? found.data : undefined);
    this.status.set(!found.isOk ? 'error' : found.data ? 'ready' : 'missing');
  }
}
