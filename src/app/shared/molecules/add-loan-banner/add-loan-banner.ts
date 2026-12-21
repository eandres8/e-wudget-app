import { Component, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * AddLoanBanner - the dashed shortcut at the foot of a list to register one more. It says
 * "Registrar nuevo préstamo" unless given another `label`, as the credit cards list does.
 *
 * @level Molecule
 * @composition Icon
 * @example <add-loan-banner (press)="form.open()" />
 */
@Component({
  selector: 'add-loan-banner',
  imports: [Icon, Pressable, Text, View],
  template: `
    <pressable
      accessibilityRole="button"
      [accessibilityLabel]="label()"
      class="flex-row items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline bg-surface/40 p-4 active:bg-surface"
      (press)="press.emit()"
    >
      <view class="h-8 w-8 items-center justify-center rounded-full bg-surface-variant">
        <icon name="add" [size]="18" />
      </view>
      <text class="font-body-semibold text-label-md text-secondary">{{ label() }}</text>
    </pressable>
  `,
})
export class AddLoanBanner {
  readonly label = input('Registrar nuevo préstamo');
  readonly press = output<void>();
}
