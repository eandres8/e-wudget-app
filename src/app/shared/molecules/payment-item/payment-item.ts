import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * PaymentItem - one installment already paid: a check, its number, the day it was paid, the
 * amount and the word "Pagada". Date and amount arrive already formatted.
 *
 * @level Molecule
 * @composition IconBadge
 * @example <payment-item title="Cuota #12" date="05 Nov 2026" amount="$620.000" />
 */
@Component({
  selector: 'payment-item',
  imports: [IconBadge, Text, View],
  templateUrl: './payment-item.html',
})
export class PaymentItem {
  /** "Cuota #12". */
  readonly title = input.required<string>();
  readonly date = input.required<string>();
  readonly amount = input.required<string>();
}
