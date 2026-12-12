import { Component, computed, input, model } from '@angular/core';
import { Text, TextInput, View } from '@ng-native/components';
import { groupThousands, stripToDigits } from '@src/app/core/utils/mask/mask.ts';

/**
 * AmountField - a numeric text field led by a currency sign. It shows the amount
 * with a dot per thousand, while `value` holds only the digits.
 *
 * @level Molecule
 * @composition Text, TextInput
 * @example <amount-field [(value)]="amount" />
 */
@Component({
  selector: 'amount-field',
  imports: [Text, TextInput, View],
  templateUrl: './amount-field.html',
})
export class AmountField {
  readonly value = model('');
  readonly label = input('Monto');

  protected readonly shown = computed(() => groupThousands(this.value()));

  protected type(text: string): void {
    this.value.set(stripToDigits(text));
  }
}
