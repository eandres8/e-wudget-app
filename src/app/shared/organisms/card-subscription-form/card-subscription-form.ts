import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import type { SubscriptionFrequency } from '@src/app/core/entities/card-subscription.ts';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';
import { SegmentedToggle, type ToggleOption } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';

/**
 * CardSubscriptionForm - the fields of a subscription: service, frequency (monthly or yearly),
 * value, charge day and, only when it is yearly, charge month. State lives in the view model.
 *
 * @level Organism
 * @composition FormField, TextField, AmountField, SegmentedToggle, Button
 * @example <card-subscription-form [(name)]="form.name" [(frequency)]="form.frequency" [(amount)]="form.amount" [(chargeDay)]="form.chargeDay" [(chargeMonth)]="form.chargeMonth" (submitted)="form.submit()" (cancelled)="form.close()" />
 */
@Component({
  selector: 'card-subscription-form',
  imports: [AmountField, Button, FormField, SegmentedToggle, Text, TextField, View],
  templateUrl: './card-subscription-form.html',
})
export class CardSubscriptionForm {
  readonly error = input('');
  readonly submitLabel = input('Guardar Suscripción');
  /** A save is running: the actions are locked. */
  readonly busy = input(false);

  readonly name = model('');
  readonly frequency = model<SubscriptionFrequency>('monthly');
  readonly amount = model('');
  readonly chargeDay = model('');
  readonly chargeMonth = model('');

  readonly submitted = output<void>();
  readonly cancelled = output<void>();

  protected readonly frequencies: readonly ToggleOption[] = [
    { value: 'monthly', label: 'Mensual' },
    { value: 'yearly', label: 'Anual' },
  ];

  protected chooseFrequency(value: string): void {
    this.frequency.set(value as SubscriptionFrequency);
  }
}
