import { Component, inject } from '@angular/core';
import { Text } from '@ng-native/components';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { LoanForm } from '@src/app/shared/organisms/loan-form/loan-form.ts';
import { LoanList } from '@src/app/shared/organisms/loan-list/loan-list.ts';
import { LoanSummary } from '@src/app/shared/organisms/loan-summary/loan-summary.ts';
import { PageHeader } from '@src/app/shared/organisms/page-header/page-header.ts';
import { DashboardTemplate } from '@src/app/shared/templates/dashboard-template/dashboard-template.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { LoansViewModel } from '@src/app/ui/loans/viewmodel/loans.view-model.ts';

/** The loans in the user's name. Binds the loans view model to its organisms. */
@Component({
  selector: 'loans-page',
  imports: [BottomSheet, DashboardTemplate, LoanForm, LoanList, LoanSummary, PageHeader, Text],
  providers: [LoanFormViewModel, LoansViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './loans.page.html',
})
export class LoansPage {
  protected readonly vm = inject(LoansViewModel);
  protected readonly form = this.vm.form;
}
