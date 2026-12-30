import { expect, test } from 'vitest';
import { AppNotification, type NotificationContent } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { toNotification, toNotificationModel, type NotificationModel } from '@src/app/core/models/notification.model.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const day = moment({ year: 2026, month: 12, day: 25 });
const card = { cardId: 'nu', cardName: 'Nu', last4: '0042' };
const contents: NotificationContent[] = [
  { kind: 'card-cutoff', ...card, cutoffDate: moment({ year: 2026, month: 12, day: 15 }), dueDate: day, balance: Money.zero },
  { kind: 'card-payment', ...card, dueDate: day, amount: Money.of(150_000), purchases: 2 },
  { kind: 'service-due', serviceId: 'luz', serviceName: 'Luz', icon: 'bolt', dueDate: day, estimatedAmount: Money.of(9) },
  {
    kind: 'subscription-charge',
    ...card,
    subscriptionId: 'netflix',
    subscriptionName: 'Netflix',
    amount: Money.of(44_900),
    chargedAt: day,
  },
];

const modelOf = (content: NotificationContent): NotificationModel => {
  const made = AppNotification.of({ id: 'n1', occurredAt: new Date(1000), isRead: true }, content);
  if (!made.isOk) throw made.error;
  return toNotificationModel(made.data);
};

test.each(contents.map((content) => [content.kind, content] as const))('%s goes to a row and back', (kind, content) => {
  const model = modelOf(content);
  const read = toNotification(model);
  if (!read.isOk) throw read.error;

  expect([model.kind, model.is_read, model.occurred_at]).toEqual([kind, 1, 1000]);
  expect(model.event_on).toBe(kind === 'card-cutoff' ? '2026-12-15' : '2026-12-25');
  expect(read.data.content).toEqual(content);
  expect([read.data.id, read.data.isRead, read.data.occurredAt]).toEqual(['n1', true, new Date(1000)]);
});

test.each([
  ['broken JSON', { content: '{' }],
  ['an empty content', { content: '{}' }],
  ['a content that is not an object', { content: 'null' }],
  ['an unknown kind', { kind: 'loan-due' }],
  ['data its entity refuses', { content: modelOf(contents[1]).content.replace('150000', '0') }],
  ['a date that is not one', { content: modelOf(contents[1]).content.replace('2026-12-25', 'soon') }],
])('a row with %s fails instead of throwing', (_case, changes) => {
  expect(toNotification({ ...modelOf(contents[1]), ...changes }).isOk).toBe(false);
});
