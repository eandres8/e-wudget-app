import { expect, test } from 'vitest';
import type { NotificationContent } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { reminderText } from '@src/app/core/services/notification/reminder-text.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const day = moment({ year: 2027, month: 1, day: 25 });
const amount = Money.of(987_654);
const card = { cardId: 'nu', cardName: 'Nu Mastercard', last4: '0042' };

test.each<[string, NotificationContent]>([
  ['Nu Mastercard', { kind: 'card-cutoff', ...card, cutoffDate: day, dueDate: day, balance: amount }],
  ['Nu Mastercard', { kind: 'card-payment', ...card, dueDate: day, amount, purchases: 2 }],
  ['Luz', { kind: 'service-due', serviceId: 'luz', serviceName: 'Luz', icon: 'bolt', dueDate: day, estimatedAmount: amount }],
  [
    'Netflix',
    { kind: 'subscription-charge', ...card, subscriptionId: 'n', subscriptionName: 'Netflix', amount, chargedAt: day },
  ],
])('names %s and the date, with no amount', (name, content) => {
  const { title, body } = reminderText(content);

  expect(title).toContain(name);
  expect(body).toContain('25 Ene');
  expect(title + body).not.toMatch(/\$|987|654/);
});
