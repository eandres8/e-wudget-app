import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { AddLoanBanner } from '@src/app/shared/molecules/add-loan-banner/add-loan-banner.ts';
import type { LoanStatus } from '@src/app/core/entities/loan.ts';
import { LoanCard } from '@src/app/shared/molecules/loan-card/loan-card.ts';

/** A loan as the list draws it: figures already formatted, the label empty when there is none. */
export interface LoanRow {
  readonly id: string;
  readonly bank: string;
  readonly label: string;
  readonly pending: string;
  readonly installment: string;
  readonly status: LoanStatus;
}

/**
 * LoanList - the heading "Préstamos a mi nombre" with its "Nuevo" action, one card per open loan
 * (or a line saying there is none), the dashed shortcut to register another and, when there are
 * closed loans, a "Cerrados" section at the end.
 *
 * @level Organism
 * @composition LoanCard, AddLoanBanner, Icon
 * @example <loan-list [rows]="rows()" (add)="form.open()" />
 */
@Component({
  selector: 'loan-list',
  imports: [AddLoanBanner, Icon, LoanCard, Pressable, Text, View],
  templateUrl: './loan-list.html',
})
export class LoanList {
  readonly rows = input.required<readonly LoanRow[]>();
  /** In the order to draw them. The section is hidden when empty. */
  readonly closedRows = input<readonly LoanRow[]>([]);
  readonly add = output<void>();
  /** The id of the loan whose card was pressed. */
  readonly open = output<string>();
}
