import { expect, test } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const date = moment({ year: 2026, month: 12, day: 23 });
const header = { id: 'n1', occurredAt: date, isRead: false };
const card = { cardId: 'nu', cardName: 'Nu Mastercard', last4: '0042' };
const cutoff = { ...card, cutoffDate: date, dueDate: date, balance: Money.of(1_180_000) };
const payment = { ...card, dueDate: date, amount: Money.of(150_000), purchases: 2 };
const service = {
  serviceId: 'luz',
  serviceName: 'Luz',
  icon: 'bolt',
  dueDate: date,
  estimatedAmount: Money.of(178_400),
};
const charge = {
  ...card,
  subscriptionId: 'netflix',
  subscriptionName: 'Netflix',
  amount: Money.of(44_900),
  chargedAt: date,
};

test('builds each kind with its category', () => {
  const built = [
    AppNotification.cardCutoff(header, cutoff),
    AppNotification.cardPayment(header, payment),
    AppNotification.serviceDue(header, service),
    AppNotification.subscriptionCharge(header, charge),
  ].map((result) => result.isOk && [result.data.content.kind, result.data.category]);

  expect(built).toEqual([
    ['card-cutoff', 'cards'],
    ['card-payment', 'cards'],
    ['service-due', 'services'],
    ['subscription-charge', 'cards'],
  ]);
});

test('admits a cutoff with nothing used', () => {
  expect(AppNotification.cardCutoff(header, { ...cutoff, balance: Money.zero }).isOk).toBe(true);
});

test.each([
  ['a cutoff without card name', AppNotification.cardCutoff(header, { ...cutoff, cardName: ' ' })],
  ['a negative balance', AppNotification.cardCutoff(header, { ...cutoff, balance: Money.of(-1) })],
  ['a payment without card name', AppNotification.cardPayment(header, { ...payment, cardName: '' })],
  ['a zero payment', AppNotification.cardPayment(header, { ...payment, amount: Money.zero })],
  ['a payment of no purchase', AppNotification.cardPayment(header, { ...payment, purchases: 0 })],
  ['a payment of half a purchase', AppNotification.cardPayment(header, { ...payment, purchases: 1.5 })],
  ['a service without name', AppNotification.serviceDue(header, { ...service, serviceName: '' })],
  ['a zero estimate', AppNotification.serviceDue(header, { ...service, estimatedAmount: Money.zero })],
  ['a charge without name', AppNotification.subscriptionCharge(header, { ...charge, subscriptionName: '' })],
  ['a charge without card name', AppNotification.subscriptionCharge(header, { ...charge, cardName: '' })],
  ['a zero charge', AppNotification.subscriptionCharge(header, { ...charge, amount: Money.zero })],
])('refuses %s', (_case, result) => {
  expect(result.isOk).toBe(false);
});

test('reading one keeps everything else, and leaves the original unread', () => {
  const built = AppNotification.cardPayment(header, payment);
  if (!built.isOk) throw built.error;

  const read = built.data.read();

  expect([read.isRead, read.id, read.content]).toEqual([true, 'n1', built.data.content]);
  expect(built.data.isRead).toBe(false);
  expect(built.data.eventOn).toBe(date);
});
