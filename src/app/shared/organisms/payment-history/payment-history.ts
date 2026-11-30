import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { PaymentItem } from '@src/app/shared/molecules/payment-item/payment-item.ts';

/** A payment as the history draws it: figures already formatted. */
export interface PaymentRow {
  readonly title: string;
  readonly date: string;
  readonly amount: string;
}

/**
 * PaymentHistory - the heading "Pagos de cuotas realizados" with a count, and one row per
 * payment in the order given. With none, a line says so.
 *
 * @level Organism
 * @composition PaymentItem
 * @example <payment-history [payments]="rows()" />
 */
@Component({
  selector: 'payment-history',
  imports: [PaymentItem, Text, View],
  templateUrl: './payment-history.html',
})
export class PaymentHistory {
  readonly payments = input.required<readonly PaymentRow[]>();

  protected readonly count = computed(() => {
    const total = this.payments().length;
    return `${total} ${total === 1 ? 'cuota' : 'cuotas'}`;
  });
}
