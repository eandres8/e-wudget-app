import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';

/**
 * StepProgress - the step's number in a circle, "Paso N de M" and a bar showing how far along.
 *
 * @level Molecule
 * @example <app-step-progress [step]="1" [total]="2" />
 */
@Component({
  selector: 'app-step-progress',
  imports: [Text, View],
  template: `
    <view class="gap-3">
      <view class="flex-row items-center gap-2">
        <view class="h-8 w-8 items-center justify-center rounded-full bg-primary">
          <text class="font-display text-body-sm text-on-primary">{{ step() }}</text>
        </view>
        <view>
          <text class="font-body-semibold text-label-sm uppercase text-secondary">Configuración inicial</text>
          <text class="font-display-semibold text-body-sm text-on-surface">Paso {{ step() }} de {{ total() }}</text>
        </view>
      </view>
      <view
        accessibilityRole="progressbar"
        [accessibilityLabel]="'Paso ' + step() + ' de ' + total()"
        class="h-1.5 overflow-hidden rounded-full bg-surface-variant"
      >
        <view class="h-full rounded-full bg-primary" [style]="{ width: percent() }" />
      </view>
    </view>
  `,
})
export class StepProgress {
  readonly step = input.required<number>();
  readonly total = input.required<number>();

  protected readonly percent = computed(() => `${Math.round((this.step() / this.total()) * 100)}%`);
}
