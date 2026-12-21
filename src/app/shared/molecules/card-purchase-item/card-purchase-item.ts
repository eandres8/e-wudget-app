import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { StatusBadge } from '@src/app/shared/atoms/status-badge/status-badge.ts';
import { IconButton } from '@src/app/shared/molecules/icon-button/icon-button.ts';

/**
 * CardPurchaseItem - one purchase in installments: its description, the date and the installment
 * in progress, the total, the installment per month and the "Editar" and "Eliminar" actions. A
 * purchase with every installment billed says "Pagada". Figures arrive already formatted.
 *
 * @level Molecule
 * @composition IconButton, StatusBadge
 * @example <card-purchase-item description="MacBook Air M3" date="12 Jun 2026" progress="Cuota 7 de 12" total="$4.560.000" installment="$380.000 / mes" (edit)="editing.open(id)" (remove)="removing.open(id)" />
 */
@Component({
  selector: 'card-purchase-item',
  imports: [IconButton, StatusBadge, Text, View],
  templateUrl: './card-purchase-item.html',
})
export class CardPurchaseItem {
  readonly description = input.required<string>();
  readonly date = input.required<string>();
  /** `Cuota 7 de 12`, or `1 cuota (sin interés)`. */
  readonly progress = input.required<string>();
  readonly total = input.required<string>();
  /** `$380.000 / mes`. */
  readonly installment = input.required<string>();
  readonly paid = input(false);

  readonly edit = output<void>();
  readonly remove = output<void>();
}
