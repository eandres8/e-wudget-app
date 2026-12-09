import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';

/**
 * LoanForm - the fields to register a loan: bank, an optional label, the value disbursed, the
 * term, what is still owed, the monthly installment, the day it is paid on and the number of the
 * next one. State lives in the view model.
 *
 * @level Organism
 * @composition FormField, TextField, AmountField, Button
 * @example <loan-form [(bank)]="bank" [(label)]="label" ... (submitted)="save()" (cancelled)="close()" />
 */
@Component({
  selector: 'loan-form',
  imports: [AmountField, Button, FormField, Text, TextField, View],
  templateUrl: './loan-form.html',
})
export class LoanForm {
  readonly error = input('');
  /** The main action's text: "Guardar Cambios" when editing. */
  readonly submitLabel = input('Guardar Préstamo');

  readonly bank = model('');
  readonly label = model('');
  readonly principal = model('');
  readonly term = model('');
  readonly pending = model('');
  readonly installment = model('');
  readonly dueDay = model('');
  readonly nextInstallment = model('');

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
