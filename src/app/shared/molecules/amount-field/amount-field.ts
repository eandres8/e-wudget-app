import { Component, input, model } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';

/**
 * AmountField - a numeric text field led by a currency sign.
 *
 * @level Molecule
 * @composition TextField, Text
 * @example <amount-field [(value)]="amount" />
 */
@Component({
  selector: 'amount-field',
  imports: [Text, TextField, View],
  template: `
    <view class="justify-center">
      <text-field
        placeholder="0"
        keyboardType="numeric"
        variant="amount"
        [label]="label()"
        [(value)]="value"
      />
      <text
        class="absolute left-4 font-display text-headline-md text-on-surface-variant"
        pointerEvents="none"
        >$</text
      >
    </view>
  `,
})
export class AmountField {
  readonly value = model('');
  readonly label = input('Monto');
}
