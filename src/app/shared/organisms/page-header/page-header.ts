import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import { IconButton } from '@src/app/shared/molecules/icon-button/icon-button.ts';

/**
 * PageHeader - the bar at the top of a page: the profile on the left, the page title in the
 * middle and the notifications on the right. Both sides share a width so the title stays centred.
 *
 * @level Organism
 * @composition IconBadge, IconButton
 * @example <page-header title="Mis Préstamos" [hasNotifications]="true" />
 */
@Component({
  selector: 'page-header',
  imports: [IconBadge, IconButton, Text, View],
  templateUrl: './page-header.html',
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly hasNotifications = input(false);
  readonly notificationsPress = output<void>();
}
