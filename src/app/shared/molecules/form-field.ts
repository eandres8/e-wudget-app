import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * FormField - a label over any control, with an optional hint underneath.
 *
 * @level Molecule
 * @composition Text
 * @example <app-form-field label="Concepto"><app-text-field [(value)]="concept" /></app-form-field>
 */
@Component({
  selector: 'app-form-field',
  imports: [Text, View],
  template: `
    <view class="gap-1.5">
      <text class="font-body-semibold text-label-md text-on-surface">{{ label() }}</text>
      <ng-content />
      @if (hint()) {
        <text class="text-body-sm text-on-surface-variant">{{ hint() }}</text>
      }
    </view>
  `,
})
export class FormField {
  readonly label = input.required<string>();
  readonly hint = input('');
}
