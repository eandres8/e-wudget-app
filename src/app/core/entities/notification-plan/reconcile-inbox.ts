import { AppNotification, type NotificationContent } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import type { PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { differenceInCalendarDays, type Moment } from '@src/app/core/utils/calendar.ts';

/** Days a notification is kept after its fact. */
const DAYS_KEPT = 90;

/** What has to change in the stored list for it to agree with the plan. */
export interface InboxChanges {
  added: readonly AppNotification[];
  /** Only their content changes: whether they are read and when they arrived stay as stored. */
  updated: readonly AppNotification[];
  removedIds: readonly string[];
}

const sameValue = (a: unknown, b: unknown): boolean => {
  if (a instanceof Money && b instanceof Money) return a.equals(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  return a === b;
};

const sameContent = (a: NotificationContent, b: NotificationContent): boolean => {
  const other = b as unknown as Record<string, unknown>;
  return Object.entries(a).every(([key, value]) => sameValue(value, other[key]));
};

/**
 * Compares the stored notifications with the planned ones. What already happened is left as it was
 * told, until it is too old; what is of today or to come follows the plan.
 */
export function reconcileInbox(
  stored: readonly AppNotification[],
  planned: readonly PlannedNotification[],
  now: Moment,
): InboxChanges {
  const plannedById = new Map(planned.map((item) => [item.id, item]));
  const storedIds = new Set(stored.map(({ id }) => id));
  const updated: AppNotification[] = [];
  const removedIds: string[] = [];

  for (const notification of stored) {
    const { id, occurredAt, isRead, content } = notification;
    const daysSince = differenceInCalendarDays(now, notification.eventOn);
    if (daysSince > DAYS_KEPT) removedIds.push(id);
    if (daysSince > 0) continue;

    const current = plannedById.get(id);
    if (!current) {
      removedIds.push(id);
    } else if (!sameContent(current.content, content)) {
      const next = AppNotification.of({ id, occurredAt, isRead }, current.content);
      if (next.isOk) updated.push(next.data);
    }
  }

  const added = planned.flatMap(({ id, reminders, since, content }) => {
    const [first] = reminders;
    if (storedIds.has(id) || first > now) return [];
    const made = AppNotification.of({ id, occurredAt: first > since ? first : since, isRead: false }, content);
    return made.isOk ? [made.data] : [];
  });

  return { added, updated, removedIds };
}
