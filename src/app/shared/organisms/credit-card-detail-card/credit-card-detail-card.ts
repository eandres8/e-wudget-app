import { Component, computed, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { networkShortLabel, type CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

const twoDigits = (day: number): string => String(day).padStart(2, '0');

/**
 * CreditCardDetailCard - the card opened: its name, the network with the last four digits and the
 * cut-off and payment days, what is used, what is left of the limit and the "Editar" and
 * "Eliminar" actions. Figures arrive already formatted.
 *
 * @level Organism
 * @composition IconBadge, Button
 * @example <credit-card-detail-card name="Bancolombia Black" network="visa" last4="4821" [cutoffDay]="15" [dueDay]="2" used="$2.450.000" available="$5.550.000" (edit)="vm.openEdit()" (remove)="vm.openRemove()" />
 */
@Component({
  selector: 'credit-card-detail-card',
  imports: [Button, IconBadge, Text, View],
  templateUrl: './credit-card-detail-card.html',
})
export class CreditCardDetailCard {
  readonly name = input.required<string>();
  readonly network = input.required<CardNetwork>();
  readonly last4 = input.required<string>();
  readonly cutoffDay = input.required<number>();
  readonly dueDay = input.required<number>();
  readonly used = input.required<string>();
  readonly available = input.required<string>();

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly summary = computed(
    () =>
      `${networkShortLabel(this.network())} •••• ${this.last4()} · Corte ${twoDigits(this.cutoffDay())} · Pago ${twoDigits(this.dueDay())}`,
  );
}
