import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import type { CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { AddLoanBanner } from '@src/app/shared/molecules/add-loan-banner/add-loan-banner.ts';
import { CreditCardItem } from '@src/app/shared/molecules/credit-card-item/credit-card-item.ts';

/** A card as the list draws it: figures already formatted. */
export interface CreditCardRow {
  readonly id: string;
  readonly name: string;
  readonly network: CardNetwork;
  readonly last4: string;
  readonly cutoffDay: number;
  readonly dueDay: number;
  readonly used: string;
  readonly available: string;
}

/**
 * CreditCardList - the heading "Mis tarjetas registradas" with its "Nueva" action, one row per
 * card (or a line saying there is none) and the dashed shortcut to add another. Pressing a row
 * emits `open` with the card's id.
 *
 * @level Organism
 * @composition CreditCardItem, AddLoanBanner, Icon
 * @example <credit-card-list [rows]="rows()" (add)="form.open()" />
 */
@Component({
  selector: 'credit-card-list',
  imports: [AddLoanBanner, CreditCardItem, Icon, Pressable, Text, View],
  templateUrl: './credit-card-list.html',
})
export class CreditCardList {
  readonly rows = input.required<readonly CreditCardRow[]>();
  readonly add = output<void>();
  /** The id of the card whose row was pressed. */
  readonly open = output<string>();
}
