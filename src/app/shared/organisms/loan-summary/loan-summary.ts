import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { StatItem } from '@src/app/shared/molecules/stat-item/stat-item.ts';

/**
 * LoanSummary - the card on top of the loans view: what is still owed in total, the monthly
 * installments added up, and how many banks the loans are with. Figures arrive already formatted.
 *
 * @level Organism
 * @composition StatItem
 * @example <loan-summary pending="$24.650.000" installment="$1.120.000" activeLabel="3 activos" entitiesLabel="3 bancos" />
 */
@Component({
  selector: 'loan-summary',
  imports: [StatItem, Text, View],
  templateUrl: './loan-summary.html',
})
export class LoanSummary {
  readonly pending = input.required<string>();
  readonly installment = input.required<string>();
  /** "3 activos", worded in the singular when there is one. */
  readonly activeLabel = input.required<string>();
  /** "3 bancos", worded in the singular when there is one. */
  readonly entitiesLabel = input.required<string>();
}
