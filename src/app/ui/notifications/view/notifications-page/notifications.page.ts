import { Component, inject } from '@angular/core';
import { Text } from '@ng-native/components';
import { DetailHeader } from '@src/app/shared/organisms/detail-header/detail-header.ts';
import { NotificationList } from '@src/app/shared/organisms/notification-list/notification-list.ts';
import { DetailTemplate } from '@src/app/shared/templates/detail-template/detail-template.ts';
import { NotificationsViewModel } from '@src/app/ui/notifications/viewmodel/notifications.view-model.ts';

/** The user's notifications, pushed over the tabs. */
@Component({
  selector: 'notifications-page',
  imports: [DetailHeader, DetailTemplate, NotificationList, Text],
  providers: [NotificationsViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './notifications.page.html',
})
export class NotificationsPage {
  protected readonly vm = inject(NotificationsViewModel);
}
