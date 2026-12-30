import type { Signal } from '@angular/core';

import type { Moment } from '@src/app/core/utils/calendar.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** A notification the system shows at a given time, even with the app closed. */
export interface ScheduledReminder {
  id: string;
  at: Moment;
  title: string;
  body: string;
}

/** Port: the notifications of the operating system. */
export abstract class NotificationScheduler {
  /** The user lets the app show notifications. */
  abstract readonly granted: Signal<boolean>;
  /** Refused, and the system will not ask again: only its settings can change it. */
  abstract readonly blocked: Signal<boolean>;
  /** Changes each time a notification arrives with the app in front. */
  abstract readonly arrived: Signal<unknown>;

  /**
   * Leaves scheduled exactly the reminders given, up to the limit and the nearest first; none
   * without the permission. What is already scheduled as it should be is not touched.
   */
  abstract replaceAll(reminders: readonly ScheduledReminder[]): Promise<Result<void>>;
  /** Asks for the permission only if the user has never answered. True when it is granted. */
  abstract askOnce(): Promise<Result<boolean>>;
  /** Asks for the permission as long as the system still lets it. True when it is granted. */
  abstract ensurePermission(): Promise<Result<boolean>>;
  /** Opens the settings of the app in the system. */
  abstract openSettings(): void;
  /** True once for each notification the user pressed, the one that opened the app included. */
  abstract takeTap(): boolean;
}
