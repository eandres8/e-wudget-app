import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Chip } from '@src/app/shared/atoms/chip.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge.ts';

/**
 * MovementItem - one row of a movements list: what, where, when, and how much.
 *
 * @level Molecule
 * @composition IconBadge, Chip
 */
@Component({
  selector: 'app-movement-item',
  imports: [Chip, IconBadge, Text, View],
  template: `
    <view
      class="flex-row items-center justify-between rounded-lg border border-card-border bg-surface p-3.5"
    >
      <view class="flex-1 flex-row items-center gap-3">
        <app-icon-badge [icon]="icon()" [tone]="income() ? 'success' : 'danger'" />
        <view class="flex-1 gap-0.5">
          <text class="font-display-semibold text-body-md text-on-surface" numberOfLines="1">
            {{ concept() }}
          </text>
          <view class="flex-row items-center gap-1.5">
            <app-chip [label]="place()" />
            <text class="font-body text-body-sm text-on-surface-variant">• {{ when() }}</text>
          </view>
        </view>
      </view>
      <view class="items-end">
        <text [class]="amountClass()">{{ amount() }}</text>
        <text class="font-body text-body-sm text-on-surface-variant">{{ detail() }}</text>
      </view>
    </view>
  `,
})
export class MovementItem {
  readonly concept = input.required<string>();
  readonly icon = input.required<string>();
  readonly income = input(false);
  readonly place = input.required<string>();
  readonly when = input.required<string>();
  readonly amount = input.required<string>();
  readonly detail = input.required<string>();

  protected readonly amountClass = computed(
    () => `font-display text-body-md ${this.income() ? 'text-success' : 'text-primary'}`,
  );
}
