import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import type { NotificationCategory } from '@src/app/core/entities/app-notification.ts';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';
import { NotificationItem, type NotificationRow } from '@src/app/shared/molecules/notification-item/notification-item.ts';

export type NotificationFilter = 'all' | NotificationCategory;

const FILTERS: readonly { value: NotificationFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'cards', label: 'Tarjetas' },
  { value: 'services', label: 'Servicios' },
];

/**
 * NotificationList - the category filters and the notifications given, or a line saying there is
 * none. It does not filter: whoever shows it passes the rows of the chosen filter.
 *
 * @level Organism
 * @composition ChoiceChip, NotificationItem
 * @example <notification-list [rows]="rows()" [filter]="filter()" (filterChosen)="choose($event)" (read)="markRead($event)" (open)="open($event)" />
 */
@Component({
  selector: 'notification-list',
  imports: [ChoiceChip, NotificationItem, Text, View],
  templateUrl: './notification-list.html',
})
export class NotificationList {
  readonly rows = input.required<readonly NotificationRow[]>();
  readonly filter = input.required<NotificationFilter>();
  readonly filterChosen = output<NotificationFilter>();
  /** The id of the notification whose link was pressed. */
  readonly open = output<string>();
  /** The id of the unread notification that was expanded. */
  readonly read = output<string>();

  protected readonly filters = FILTERS;
}
