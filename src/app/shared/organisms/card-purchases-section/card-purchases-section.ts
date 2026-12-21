import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { CardPurchaseItem } from '@src/app/shared/molecules/card-purchase-item/card-purchase-item.ts';

/** A purchase as the section draws it: figures already formatted. */
export interface CardPurchaseRow {
  readonly id: string;
  readonly description: string;
  readonly date: string;
  readonly progress: string;
  readonly total: string;
  readonly installment: string;
  readonly paid: boolean;
}

/**
 * CardPurchasesSection - "Compras y Cuotas": the count and the "Agregar" action, one row per
 * purchase in the order registered, a line when there are none and a line when they could not be
 * read.
 *
 * @level Organism
 * @composition CardPurchaseItem, Icon
 * @example <card-purchases-section [rows]="vm.purchaseRows()" [failed]="vm.purchasesFailed()" (add)="purchaseForm.open()" (edit)="vm.openEditPurchase($event)" (remove)="vm.openRemovePurchase($event)" />
 */
@Component({
  selector: 'card-purchases-section',
  imports: [CardPurchaseItem, Icon, Pressable, Text, View],
  templateUrl: './card-purchases-section.html',
})
export class CardPurchasesSection {
  readonly rows = input.required<readonly CardPurchaseRow[]>();
  /** The purchases could not be read. */
  readonly failed = input(false);

  readonly add = output<void>();
  /** The id of the purchase to edit. */
  readonly edit = output<string>();
  /** The id of the purchase to delete. */
  readonly remove = output<string>();
}
