import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge.ts';
import { IconButton } from '@src/app/shared/molecules/icon-button.ts';

/**
 * DashboardHeader - avatar and greeting on the left, notifications on the right.
 *
 * @level Organism
 * @composition IconBadge, IconButton
 */
@Component({
  selector: 'app-dashboard-header',
  imports: [IconBadge, IconButton, Text, View],
  template: `
    <view class="flex-row items-center justify-between">
      <view class="flex-row items-center gap-3">
        <app-icon-badge icon="account_circle" [diameter]="36" [iconSize]="18" />
        <view>
          <text class="font-body text-body-sm text-on-surface-variant">Bienvenido de nuevo</text>
          <text class="font-display-semibold text-headline-sm text-on-surface">
            {{ name() }}
          </text>
        </view>
      </view>
      <app-icon-button
        icon="notifications"
        label="Notificaciones"
        [dot]="hasNotifications()"
        (press)="notificationsPress.emit()"
      />
    </view>
  `,
})
export class DashboardHeader {
  readonly name = input.required<string>();
  readonly hasNotifications = input(false);
  readonly notificationsPress = output<void>();
}
