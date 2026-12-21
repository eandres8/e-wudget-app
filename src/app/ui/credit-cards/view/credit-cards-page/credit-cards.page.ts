import { Component, inject } from '@angular/core';
import { Text } from '@ng-native/components';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { CreditCardForm } from '@src/app/shared/organisms/credit-card-form/credit-card-form.ts';
import { CreditCardList } from '@src/app/shared/organisms/credit-card-list/credit-card-list.ts';
import { CreditCardSummary } from '@src/app/shared/organisms/credit-card-summary/credit-card-summary.ts';
import { PageHeader } from '@src/app/shared/organisms/page-header/page-header.ts';
import { DashboardTemplate } from '@src/app/shared/templates/dashboard-template/dashboard-template.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';
import { CreditCardsViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-cards.view-model.ts';

/** The credit cards in the user's name. Binds the credit cards view model to its organisms. */
@Component({
  selector: 'credit-cards-page',
  imports: [BottomSheet, CreditCardForm, CreditCardList, CreditCardSummary, DashboardTemplate, PageHeader, Text],
  providers: [CreditCardFormViewModel, CreditCardsViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './credit-cards.page.html',
})
export class CreditCardsPage {
  protected readonly vm = inject(CreditCardsViewModel);
  protected readonly form = this.vm.form;
}
