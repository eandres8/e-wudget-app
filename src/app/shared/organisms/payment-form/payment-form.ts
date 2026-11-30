import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * PaymentForm - the content of the payment sheet: a summary of the installment to pay, the
 * "Confirmar pago" action and "Cancelar". Figures arrive already formatted.
 *
 * @level Organism
 * @composition IconBadge, Button
 * @example <payment-form title="Cuota #13" due="05 Dic 2026" amount="$620.000" (confirmed)="pay.confirm()" (cancelled)="pay.close()" />
 */
@Component({
  selector: 'payment-form',
  imports: [Button, IconBadge, Text, View],
  templateUrl: './payment-form.html',
})
export class PaymentForm {
  /** "Cuota #13". */
  readonly title = input.required<string>();
  readonly due = input.required<string>();
  readonly amount = input.required<string>();

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
