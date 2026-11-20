import { Component, computed, input } from '@angular/core';
import { View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * IconTile - a dark rounded tile with an icon and a small status badge on its corner.
 *
 * @level Molecule
 * @composition Icon
 * @example <icon-tile icon="database" badgeIcon="lock" badgeTone="success" />
 */
@Component({
  selector: 'icon-tile',
  imports: [Icon, View],
  template: `
    <view class="h-12 w-12 items-center justify-center rounded-lg bg-primary shadow-sm">
      <icon [name]="icon()" [size]="24" colorClass="text-on-primary" />
      <view [class]="badgeClass()">
        <icon [name]="badgeIcon()" [size]="12" colorClass="text-white" />
      </view>
    </view>
  `,
})
export class IconTile {
  readonly icon = input.required<string>();
  readonly badgeIcon = input.required<string>();
  readonly badgeTone = input<'success' | 'warning'>('success');

  protected readonly badgeClass = computed(
    () =>
      `absolute -bottom-1 -right-1 h-5 w-5 items-center justify-center rounded-full border-2 border-surface ${
        this.badgeTone() === 'success' ? 'bg-success' : 'bg-warning'
      }`,
  );
}
