import { Component, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * AddLoanBanner - the dashed shortcut at the foot of the loans list to register another loan.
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
      accessibilityLabel="Registrar nuevo préstamo"
      class="flex-row items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline bg-surface/40 p-4 active:bg-surface"
      (press)="press.emit()"
    >
      <view class="h-8 w-8 items-center justify-center rounded-full bg-surface-variant">
        <icon name="add" [size]="18" />
      </view>
      <text class="font-body-semibold text-label-md text-secondary">Registrar nuevo préstamo</text>
    </pressable>
  `,
})
export class AddLoanBanner {
  readonly press = output<void>();
}
