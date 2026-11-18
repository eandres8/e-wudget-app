import { Component, computed, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * Checkbox - the drawn box only. It is not a control: the row that holds it is the pressable
 * and announces the checked state, so a screen reader meets one element, not two.
 *
 * @level Atom
 * @composition Icon
 * @example <checkbox [checked]="selected()" />
 */
@Component({
  selector: 'checkbox',
  imports: [Icon, View],
  template: `
    <view
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      [class]="boxClass()"
    >
      @if (checked()) {
        <icon name="check" [size]="16" colorClass="text-on-primary" />
      }
    </view>
  `,
})
export class Checkbox {
  readonly checked = input(false);

  protected readonly boxClass = computed(
    () =>
      `h-5 w-5 items-center justify-center rounded-sm border ${
        this.checked() ? 'border-primary bg-primary' : 'border-outline bg-surface'
      }`,
  );
}
