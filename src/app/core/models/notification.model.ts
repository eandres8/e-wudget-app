import { AppNotification, type NotificationContent } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { fromIsoDate, toIsoDate, type Moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** A notification as it is stored. */
export interface NotificationModel {
  id: string;
  kind: string;
  /** `YYYY-MM-DD`. */
  event_on: string;
  occurred_at: number;
  is_read: number;
  /** The data of its kind as JSON: amounts in pesos and days as `YYYY-MM-DD`. */
  content: string;
}

export function toNotificationModel(notification: AppNotification): NotificationModel {
  const { kind, ...data } = notification.content;
  const plain = Object.entries(data).map(([key, value]) => [key, toPlain(value)]);
  return {
    id: notification.id,
    kind,
    event_on: toIsoDate(notification.eventOn),
    occurred_at: notification.occurredAt.getTime(),
    is_read: notification.isRead ? 1 : 0,
    content: JSON.stringify(Object.fromEntries(plain)),
  };
}

/** The entity, checked by its own rules; a row that cannot be read fails. */
export function toNotification(model: NotificationModel): Result<AppNotification> {
  try {
    const content = toContent(model.kind, JSON.parse(model.content));
    return AppNotification.of(
      { id: model.id, occurredAt: new Date(model.occurred_at), isRead: model.is_read === 1 },
      content,
    );
  } catch (failure) {
    return Result.fail(new Error(`Unreadable notification ${model.id}`, { cause: failure }));
  }
}

const toPlain = (value: string | number | Money | Moment): string | number => {
  if (value instanceof Money) return value.pesos;
  return value instanceof Date ? toIsoDate(value) : value;
};

function toContent(kind: string, data: Record<string, unknown>): NotificationContent {
  const text = (key: string): string => {
    const value = data[key];
    if (typeof value !== 'string') throw new Error(`${key} is not a text`);
    return value;
  };
  const number = (key: string): number => {
    const value = data[key];
    if (typeof value !== 'number') throw new Error(`${key} is not a number`);
    return value;
  };
  const money = (key: string): Money => Money.of(number(key));
  const day = (key: string): Moment => {
    const value = fromIsoDate(text(key));
    if (Number.isNaN(value.getTime())) throw new Error(`${key} is not a date`);
    return value;
  };
  const card = () => ({ cardId: text('cardId'), cardName: text('cardName'), last4: text('last4') });

  switch (kind) {
    case 'card-cutoff':
      return { kind, ...card(), cutoffDate: day('cutoffDate'), dueDate: day('dueDate'), balance: money('balance') };
    case 'card-payment':
      return { kind, ...card(), dueDate: day('dueDate'), amount: money('amount'), purchases: number('purchases') };
    case 'service-due':
      return {
        kind,
        serviceId: text('serviceId'),
        serviceName: text('serviceName'),
        icon: text('icon'),
        dueDate: day('dueDate'),
        estimatedAmount: money('estimatedAmount'),
      };
    case 'subscription-charge':
      return {
        kind,
        ...card(),
        subscriptionId: text('subscriptionId'),
        subscriptionName: text('subscriptionName'),
        amount: money('amount'),
        chargedAt: day('chargedAt'),
      };
    default:
      throw new Error(`Unknown kind ${kind}`);
  }
}
