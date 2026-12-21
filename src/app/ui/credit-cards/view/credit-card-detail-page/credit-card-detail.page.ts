import { Component, effect, inject, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { CardPurchaseForm } from '@src/app/shared/organisms/card-purchase-form/card-purchase-form.ts';
import { CardPurchasesSection } from '@src/app/shared/organisms/card-purchases-section/card-purchases-section.ts';
import { CardSubscriptionForm } from '@src/app/shared/organisms/card-subscription-form/card-subscription-form.ts';
import { CardSubscriptionSheet } from '@src/app/shared/organisms/card-subscription-sheet/card-subscription-sheet.ts';
import { CardSubscriptionsSection } from '@src/app/shared/organisms/card-subscriptions-section/card-subscriptions-section.ts';
import { ConfirmDialog } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';
import { CreditCardDetailCard } from '@src/app/shared/organisms/credit-card-detail-card/credit-card-detail-card.ts';
import { CreditCardForm } from '@src/app/shared/organisms/credit-card-form/credit-card-form.ts';
import { DetailHeader } from '@src/app/shared/organisms/detail-header/detail-header.ts';
import { DetailTemplate } from '@src/app/shared/templates/detail-template/detail-template.ts';
import { CardPurchaseFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-purchase-form.view-model.ts';
import { CardSubscriptionFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-subscription-form.view-model.ts';
import { CreditCardDetailViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-detail.view-model.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

/**
 * One credit card opened: its figures, its purchases in installments and its subscriptions, with
 * the flows to edit and delete the card, register and change purchases and subscriptions, and
 * suspend, cancel and reactivate the latter. The route's `id` arrives as an input.
 */
@Component({
  selector: 'credit-card-detail-page',
  imports: [
    BottomSheet,
    Button,
    CardPurchaseForm,
    CardPurchasesSection,
    CardSubscriptionForm,
    CardSubscriptionSheet,
    CardSubscriptionsSection,
    ConfirmDialog,
    CreditCardDetailCard,
    CreditCardForm,
    DetailHeader,
    DetailTemplate,
    IconBadge,
    Text,
    View,
  ],
  providers: [
    CreditCardFormViewModel,
    CardPurchaseFormViewModel,
    CardSubscriptionFormViewModel,
    CreditCardDetailViewModel,
  ],
  host: { style: 'flex: 1' },
  templateUrl: './credit-card-detail.page.html',
})
export class CreditCardDetailPage {
  readonly id = input.required<string>();

  protected readonly vm = inject(CreditCardDetailViewModel);
  protected readonly form = this.vm.form;
  protected readonly purchaseForm = this.vm.purchaseForm;
  protected readonly subscriptionForm = this.vm.subscriptionForm;

  constructor() {
    effect(() => this.vm.id.set(this.id()));
  }
}
