import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * CreditCardSummary - the card on top of the credit cards view: the total balance used, how many
 * cards there are, a bar with the share of the limit in use, what is left and the total limit.
 * Figures arrive already formatted; the percentage is a number from 0 to 100.
 *
 * @level Organism
 * @composition Text
 * @example <credit-card-summary used="$4.290.000" countLabel="3 tarjetas" [usagePercent]="24" available="$13.710.000" limit="$18.000.000" />
 */
@Component({
  selector: 'credit-card-summary',
  imports: [Text, View],
  templateUrl: './credit-card-summary.html',
})
export class CreditCardSummary {
  readonly used = input.required<string>();
  /** "3 tarjetas", worded in the singular when there is one. */
  readonly countLabel = input.required<string>();
  readonly usagePercent = input.required<number>();
  readonly available = input.required<string>();
  readonly limit = input.required<string>();

  protected readonly fill = computed(() => `${Math.min(100, Math.max(0, this.usagePercent()))}%`);
}
