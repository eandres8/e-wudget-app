import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * PendingInstallment - the installment still to pay: its number, when it is due, its amount and
 * the "Pagar" action. Date and amount arrive already formatted.
 *
 * @level Molecule
 * @composition IconBadge
 * @example <pending-installment title="Cuota #13" due="05 Dic 2026" amount="$620.000" (pay)="openPayment()" />
 */
@Component({
  selector: 'pending-installment',
  imports: [IconBadge, Pressable, Text, View],
  templateUrl: './pending-installment.html',
})
export class PendingInstallment {
  /** "Cuota #13". */
  readonly title = input.required<string>();
  readonly due = input.required<string>();
  readonly amount = input.required<string>();
  readonly pay = output<void>();
}
