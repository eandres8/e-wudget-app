import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { StatCell } from '@src/app/shared/molecules/stat-cell/stat-cell.ts';

/** The estimated cost of a loan as it is drawn: figures already formatted. */
export interface ProjectionView {
  readonly monthlyRate: string;
  readonly annualRate: string;
  /** Absent when the installment does not cover the interest. */
  readonly outlook?: {
    readonly installments: string;
    readonly interest: string;
    /** Absent when nothing is owed. */
    readonly next?: { readonly interest: string; readonly principal: string };
  };
}

/**
 * LoanProjection - the heading "Proyección del crédito" with the rates, what is left to pay and how
 * the next installment splits. Without a projection it invites to complete the loan.
 *
 * @level Organism
 * @composition StatCell
 * @example <loan-projection [projection]="projection()" />
 */
@Component({
  selector: 'loan-projection',
  imports: [StatCell, Text, View],
  templateUrl: './loan-projection.html',
})
export class LoanProjection {
  readonly projection = input<ProjectionView>();
}
