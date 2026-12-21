import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';

/**
 * CardPurchaseForm - the fields of a purchase in installments: merchant or description, number of
 * installments and total value. The date is always today, so it is not asked. State lives in the
 * view model.
 *
 * @level Organism
 * @composition FormField, TextField, AmountField, Button
 * @example <card-purchase-form [(description)]="form.description" [(installments)]="form.installments" [(total)]="form.total" (submitted)="form.submit()" (cancelled)="form.close()" />
 */
@Component({
  selector: 'card-purchase-form',
  imports: [AmountField, Button, FormField, Text, TextField, View],
  templateUrl: './card-purchase-form.html',
})
export class CardPurchaseForm {
  readonly error = input('');
  readonly submitLabel = input('Guardar Compra');
  /** A save is running: the actions are locked. */
  readonly busy = input(false);

  readonly description = model('');
  readonly installments = model('');
  readonly total = model('');

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
