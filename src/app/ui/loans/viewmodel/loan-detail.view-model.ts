import { PlatformLocation } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { NativeNavigation, type NativePlatformLocation } from '@ng-native/router';
import type { PaymentRow } from '@src/app/shared/organisms/payment-history/payment-history.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { findMockLoan } from '@src/app/ui/loans/viewmodel/loans.mock.ts';

/** The installment to pay, as the detail draws it. */
export interface InstallmentView {
  readonly title: string;
  readonly due: string;
  readonly amount: string;
}

/**
 * What the loan detail shows and does. The loan comes from the demo data by `id`; the payment,
 * edit and delete flows only open and close their panels, and leave the data as it was.
 */
@Injectable()
export class LoanDetailViewModel {
  readonly form = inject(LoanFormViewModel);
  private readonly navigation = inject(NativeNavigation);
  private readonly location = inject(PlatformLocation) as NativePlatformLocation;

  /** The route's `id`, set by the page. */
  readonly id = signal('');
  readonly paying = signal(false);
  readonly removing = signal(false);

  readonly loan = computed(() => findMockLoan(this.id()));

  readonly nextInstallment = computed<InstallmentView | undefined>(() => {
    const next = this.loan()?.nextInstallment;
    return next && { title: `Cuota #${next.number}`, due: next.due, amount: next.amount.format() };
  });

  readonly payments = computed<readonly PaymentRow[]>(() =>
    (this.loan()?.payments ?? []).map(({ number, date, amount }) => ({
      title: `Cuota #${number}`,
      date,
      amount: amount.format(),
    })),
  );

  readonly pending = computed(() => this.loan()?.pending.format() ?? '');
  readonly installment = computed(() => this.loan()?.installment.format() ?? '');
  readonly removeMessage = computed(
    () => `¿Eliminar el préstamo de ${this.loan()?.bank ?? ''}? Esta acción no se puede deshacer.`,
  );

  openEdit(): void {
    const loan = this.loan();
    if (loan) this.form.edit(loan);
  }

  openPayment(): void {
    if (this.nextInstallment()) this.paying.set(true);
  }

  closePayment(): void {
    this.paying.set(false);
  }

  /** Nothing is stored yet, so paying only closes the panel. */
  confirmPayment(): void {
    this.paying.set(false);
  }

  openRemove(): void {
    if (this.loan()) this.removing.set(true);
  }

  closeRemove(): void {
    this.removing.set(false);
  }

  /** Nothing is stored yet, so deleting closes the dialog and goes back to the list. */
  confirmRemove(): void {
    this.removing.set(false);
    this.back();
  }

  /**
   * Back to where the page was opened from. When it is the first entry of the history, as after
   * a deep link, there is nothing behind it, so it replaces the stack with the loans list.
   */
  back(): void {
    if (this.location.ɵurlAt(-1) === null) void this.navigation.reset('/prestamos');
    else this.navigation.back();
  }
}
