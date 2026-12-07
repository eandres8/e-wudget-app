import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * PaymentForm - the content of the payment sheet: a summary of the installment to pay, the balance
 * left after paying it, the "Confirmar pago" action and "Cancelar". Figures arrive already
 * formatted. `busy` locks both actions while the payment is saved.
 *
 * @level Organism
 * @composition IconBadge, FormField, AmountField, Button
 * @example <payment-form title="Cuota #13" due="05 Dic 2026" amount="$620.000" (confirmed)="pay.confirm()" (cancelled)="pay.close()" />
 */
@Component({
  selector: 'payment-form',
  imports: [AmountField, Button, FormField, IconBadge, Text, View],
  templateUrl: './payment-form.html',
})
export class PaymentForm {
  /** "Cuota #13". */
  readonly title = input.required<string>();
  readonly due = input.required<string>();
  readonly amount = input.required<string>();
  readonly balance = model('');
  readonly error = input('');
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected confirm(): void {
    if (!this.busy()) this.confirmed.emit();
  }
}
