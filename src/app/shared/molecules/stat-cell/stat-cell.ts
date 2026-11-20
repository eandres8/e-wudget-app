import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * StatCell - a centered figure over a small label, to sit in a row of cells.
 *
 * @level Molecule
 * @composition Text
 * @example <stat-cell label="Movimientos" value="24" />
 */
@Component({
  selector: 'stat-cell',
  imports: [Text, View],
  template: `
    <view class="flex-1 items-center">
      <text class="font-display text-body-md text-on-surface">{{ value() }}</text>
      <text class="font-body text-label-sm text-on-surface-variant">{{ label() }}</text>
    </view>
  `,
})
export class StatCell {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}
