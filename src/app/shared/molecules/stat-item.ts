import { Component, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { BadgeTone, IconBadge } from '@src/app/shared/molecules/icon-badge.ts';

/**
 * StatItem - a small icon badge beside a label and a figure.
 *
 * @level Molecule
 * @composition IconBadge
 * @example <app-stat-item icon="arrow_downward" tone="success" label="Ingresos mes" value="+$6,200,000" />
 */
@Component({
  selector: 'app-stat-item',
  imports: [IconBadge, Text, View],
  template: `
    <view class="flex-1 flex-row items-center gap-2.5">
      <app-icon-badge [icon]="icon()" [tone]="tone()" [diameter]="32" [iconSize]="18" />
      <view>
        <text class="font-body-medium text-label-sm text-on-surface-variant">{{ label() }}</text>
        <text class="font-body-semibold text-body-md text-primary">{{ value() }}</text>
      </view>
    </view>
  `,
})
export class StatItem {
  readonly icon = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}
