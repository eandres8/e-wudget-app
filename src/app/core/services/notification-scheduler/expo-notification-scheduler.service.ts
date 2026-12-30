import { Injectable, inject } from '@angular/core';
import { DeepLinks } from '@ng-native/device';
import { Notifications, TriggerType } from '@ng-native/expo/notifications';

import {
  NotificationScheduler,
  type ScheduledReminder,
} from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** iOS keeps 64 pending notifications per app and drops the rest; this leaves some margin. */
const MAX_SCHEDULED = 50;
const CHANNEL_ID = 'reminders';
/** `AndroidImportance.DEFAULT`. Importing the enum loads the native module, which tests cannot. */
const DEFAULT_IMPORTANCE = 5;

/**
 * Tells whether what is scheduled is still right. It is kept in the notification's data because
 * the system does not give the date back: iOS answers with the seconds that were left.
 */
const fingerprintOf = ({ at, title, body }: ScheduledReminder): string => JSON.stringify([at.getTime(), title, body]);

/** `NotificationScheduler` over `expo-notifications`. */
@Injectable()
export class ExpoNotificationScheduler extends NotificationScheduler {
  private readonly notifications = inject(Notifications);
  private readonly links = inject(DeepLinks);

  readonly granted = this.notifications.permission.granted;
  readonly blocked = this.notifications.permission.blocked;
  readonly arrived = this.notifications.latest;

  constructor() {
    super();
    // Without a handler, a notification that arrives with the app in front is not shown.
    this.notifications.setHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    void attempt(() => this.notifications.permission.check());
  }

  replaceAll(reminders: readonly ScheduledReminder[]): Promise<Result<void>> {
    return attempt(async () => {
      const granted = await this.notifications.permission.check();
      const nearest = [...reminders].sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_SCHEDULED);
      const wanted = new Map((granted ? nearest : []).map((reminder) => [reminder.id, reminder]));

      for (const { identifier, content } of await this.notifications.scheduled()) {
        const reminder = wanted.get(identifier);
        if (reminder && content.data?.['fingerprint'] === fingerprintOf(reminder)) wanted.delete(identifier);
        else await this.notifications.cancel(identifier);
      }

      if (wanted.size === 0) return;
      await this.createChannel();
      for (const reminder of wanted.values()) await this.schedule(reminder);
    });
  }

  askOnce(): Promise<Result<boolean>> {
    return attempt(async () => {
      const { permission } = this.notifications;
      if (await permission.check()) return true;
      return permission.status() === 'undetermined' ? this.ask() : false;
    });
  }

  ensurePermission(): Promise<Result<boolean>> {
    return attempt(() => this.ask());
  }

  openSettings(): void {
    this.links.openSettings();
  }

  takeTap(): boolean {
    if (!this.notifications.take()) return false;
    // Forgotten by the system too, or the next launch would take it again.
    void attempt(() => this.notifications.clearResponse());
    return true;
  }

  /** The channel goes first: Android 13 shows no dialog to an app that has none. */
  private async ask(): Promise<boolean> {
    await this.createChannel();
    return this.notifications.permission.ensure();
  }

  /** Creating it again changes nothing. iOS has no channels and ignores it. */
  private async createChannel(): Promise<void> {
    await this.notifications.setChannel(CHANNEL_ID, { name: 'Recordatorios', importance: DEFAULT_IMPORTANCE });
  }

  private async schedule(reminder: ScheduledReminder): Promise<void> {
    await this.notifications.schedule({
      identifier: reminder.id,
      content: {
        title: reminder.title,
        body: reminder.body,
        sound: 'default',
        data: { fingerprint: fingerprintOf(reminder) },
      },
      trigger: { type: TriggerType.DATE, date: reminder.at, channelId: CHANNEL_ID },
    });
  }
}
