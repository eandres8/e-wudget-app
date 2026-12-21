import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { networkShortLabel, type CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/** The tile and glyph colours of each network, from the theme tokens. */
const NETWORK_TONES: Record<CardNetwork, { tile: string; icon: string }> = {
  visa: { tile: 'bg-primary', icon: 'text-on-primary' },
  mastercard: { tile: 'bg-info', icon: 'text-on-info' },
  amex: { tile: 'bg-danger', icon: 'text-on-danger' },
};

const twoDigits = (day: number): string => String(day).padStart(2, '0');

/**
 * CreditCardItem - one credit card: its name, network with the last four digits, the cut-off and
 * payment days, what is used and what is left of the limit. The whole row is a button, with a
 * chevron, that emits `press`. Figures arrive already formatted.
 *
 * @level Molecule
 * @composition Icon
 * @example <credit-card-item name="Bancolombia Black" network="visa" last4="4821" [cutoffDay]="15" [dueDay]="2" used="$2.450.000" available="$5.550.000" />
 */
@Component({
  selector: 'credit-card-item',
  imports: [Icon, Pressable, Text, View],
  templateUrl: './credit-card-item.html',
})
export class CreditCardItem {
  readonly name = input.required<string>();
  readonly network = input.required<CardNetwork>();
  readonly last4 = input.required<string>();
  readonly cutoffDay = input.required<number>();
  readonly dueDay = input.required<number>();
  readonly used = input.required<string>();
  readonly available = input.required<string>();

  readonly press = output<void>();

  protected readonly tone = computed(() => NETWORK_TONES[this.network()]);
  protected readonly tileClass = computed(
    () => `h-11 w-11 items-center justify-center rounded-xl ${this.tone().tile}`,
  );
  protected readonly cardNumber = computed(() => `${networkShortLabel(this.network())} •••• ${this.last4()}`);
  protected readonly schedule = computed(
    () => `Corte ${twoDigits(this.cutoffDay())} · Pago ${twoDigits(this.dueDay())}`,
  );
}
