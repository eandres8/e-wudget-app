import { Component, input, model } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { TextField } from '@src/app/shared/atoms/text-field.ts';

/**
 * AmountField - a numeric text field led by a currency sign.
 *
 * @level Molecule
 * @composition TextField, Text
 * @example <app-amount-field [(value)]="amount" />
 */
@Component({
  selector: 'app-amount-field',
  imports: [Text, TextField, View],
  template: `
    <view class="flex-row items-center gap-2">
      <text class="font-display text-headline-sm text-on-surface-variant">$</text>
      <app-text-field
        class="flex-1"
        placeholder="0"
        keyboardType="numeric"
        [label]="label()"
        [(value)]="value"
      />
    </view>
  `,
})
export class AmountField {
  readonly value = model('');
  readonly label = input('Monto');
}
