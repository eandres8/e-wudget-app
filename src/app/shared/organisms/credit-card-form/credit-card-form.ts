import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { CARD_NETWORKS, networkLabel, type CardNetwork } from '@src/app/core/entities/credit-card.ts';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';

/**
 * CreditCardForm - the fields to register or edit a credit card: name, network, last four digits,
 * limit, balance, cut-off day and payment day. While editing the balance is the manual one, with a
 * line that shows the total owed. State lives in the view model.
 *
 * @level Organism
 * @composition FormField, TextField, AmountField, ChoiceChip, Button
 * @example <credit-card-form [(name)]="name" [(network)]="network" ... (submitted)="save()" (cancelled)="close()" />
 */
@Component({
  selector: 'credit-card-form',
  imports: [AmountField, Button, ChoiceChip, FormField, Text, TextField, View],
  templateUrl: './credit-card-form.html',
})
export class CreditCardForm {
  readonly error = input('');
  readonly submitLabel = input('Guardar Tarjeta');
  /** Editing a card: the balance is the manual one and a line says what is owed in total. */
  readonly editing = input(false);
  /** The balance owed with the purchases, formatted; shown only while editing. */
  readonly usedTotal = input('');

  readonly name = model('');
  readonly network = model<CardNetwork>('visa');
  readonly last4 = model('');
  readonly limit = model('');
  readonly manualBalance = model('');
  readonly cutoffDay = model('');
  readonly dueDay = model('');

  readonly submitted = output<void>();
  readonly cancelled = output<void>();

  protected readonly networks = CARD_NETWORKS.map((value) => ({ value, label: networkLabel(value) }));
}
