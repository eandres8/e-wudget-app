import { Component, input, linkedSignal, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { IconBadge, type BadgeTone } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/** A notification as it is drawn: every text already written. */
export interface NotificationRow {
  readonly id: string;
  readonly icon: string;
  readonly tone: BadgeTone;
  readonly category: string;
  /** `Hoy, 8:00 am`, `Ayer`, `Hace 2 d`. */
  readonly when: string;
  readonly title: string;
  /** The one line shown while collapsed. */
  readonly preview: string;
  /** The detail shown while expanded. */
  readonly description: string;
  readonly unread: boolean;
  /** The label of its link; a notification without one leads nowhere. */
  readonly action?: string;
}

/**
 * NotificationItem - one notification: icon, category and moment, title and a dot while unread.
 * Pressing it expands the detail, with its link if it has one, or collapses it to one line. It
 * starts expanded when unread.
 *
 * @level Molecule
 * @composition IconBadge, Icon, Button
 * @example <notification-item [row]="row" (open)="vm.open(row.id)" />
 */
@Component({
  selector: 'notification-item',
  imports: [Button, Icon, IconBadge, Pressable, Text, View],
  templateUrl: './notification-item.html',
})
export class NotificationItem {
  readonly row = input.required<NotificationRow>();
  readonly open = output<void>();

  protected readonly expanded = linkedSignal(() => this.row().unread);

  protected toggle(): void {
    this.expanded.update((expanded) => !expanded);
  }
}
