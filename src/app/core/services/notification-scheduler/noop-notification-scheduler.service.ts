import { Injectable, signal } from '@angular/core';

import {
  NotificationScheduler,
  type ScheduledReminder,
} from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Stands in for the system in tests: keeps what it is given and grants the permission when asked. */
@Injectable()
export class NoopNotificationScheduler extends NotificationScheduler {
  readonly granted = signal(false);
  readonly blocked = signal(false);
  readonly arrived = signal<unknown>(null);
  /** What the last `replaceAll` left scheduled. */
  scheduled: readonly ScheduledReminder[] = [];

  async replaceAll(reminders: readonly ScheduledReminder[]): Promise<Result<void>> {
    this.scheduled = reminders;
    return Result.ok(undefined);
  }

  askOnce(): Promise<Result<boolean>> {
    return this.ensurePermission();
  }

  async ensurePermission(): Promise<Result<boolean>> {
    if (!this.blocked()) this.granted.set(true);
    return Result.ok(this.granted());
  }

  openSettings(): void {
    // There are no settings to open.
  }

  takeTap(): boolean {
    return false;
  }
}
