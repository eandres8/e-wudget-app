import { Component, effect, inject, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import { PendingInstallment } from '@src/app/shared/molecules/pending-installment/pending-installment.ts';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { ConfirmDialog } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';
import { DetailHeader } from '@src/app/shared/organisms/detail-header/detail-header.ts';
import { LoanDetailCard } from '@src/app/shared/organisms/loan-detail-card/loan-detail-card.ts';
import { LoanForm } from '@src/app/shared/organisms/loan-form/loan-form.ts';
import { LoanProjection } from '@src/app/shared/organisms/loan-projection/loan-projection.ts';
import { PaymentForm } from '@src/app/shared/organisms/payment-form/payment-form.ts';
import { PaymentHistory } from '@src/app/shared/organisms/payment-history/payment-history.ts';
import { DetailTemplate } from '@src/app/shared/templates/detail-template/detail-template.ts';
import { LoanDetailViewModel } from '@src/app/ui/loans/viewmodel/loan-detail.view-model.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

/**
 * One loan opened: its figures, the installment to pay and the payments made, with the flows to
 * pay, edit, close and delete it. The route's `id` arrives as an input.
 */
@Component({
  selector: 'loan-detail-page',
  imports: [
    BottomSheet,
    Button,
    ConfirmDialog,
    DetailHeader,
    DetailTemplate,
    IconBadge,
    LoanDetailCard,
    LoanForm,
    LoanProjection,
    PaymentForm,
    PaymentHistory,
    PendingInstallment,
    Text,
    View,
  ],
  providers: [LoanFormViewModel, LoanDetailViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './loan-detail.page.html',
})
export class LoanDetailPage {
  readonly id = input.required<string>();

  protected readonly vm = inject(LoanDetailViewModel);
  protected readonly form = this.vm.form;

  constructor() {
    effect(() => this.vm.id.set(this.id()));
  }
}
