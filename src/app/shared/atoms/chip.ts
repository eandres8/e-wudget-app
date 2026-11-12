import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * Chip - a small pill of text, such as the place a movement belongs to.
 *
 * @level Atom
 * @example <app-chip label="Mi Casa" />
 */
@Component({
  selector: 'app-chip',
  imports: [Text, View],
  template: `
    <view class="self-start rounded-sm bg-surface-variant px-1.5 py-0.5">
      <text class="font-body text-[10px] text-secondary">{{ label() }}</text>
    </view>
  `,
})
export class Chip {
  readonly label = input.required<string>();
}
