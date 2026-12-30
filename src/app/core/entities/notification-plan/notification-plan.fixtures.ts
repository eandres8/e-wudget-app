import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CardSubscription, type CardSubscriptionProps } from '@src/app/core/entities/card-subscription.ts';
import { CreditCard, type CreditCardProps } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import {
  planNotifications,
  type NotificationFacts,
  type PlannedNotification,
} from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { fromIsoDate, moment, type Moment } from '@src/app/core/utils/calendar.ts';

/** Builders for the tests of the notification plan. */

export const at = (iso: string, hours = 0, minutes = 0): Moment => {
  const day = fromIsoDate(iso);
  return moment({ year: day.getFullYear(), month: day.getMonth() + 1, day: day.getDate(), hours, minutes });
};

export const card = (changes: Partial<CreditCardProps> = {}) =>
  new CreditCard({
    id: 'nu',
    name: 'Nu Mastercard',
    network: 'mastercard',
    last4: '0042',
    limit: Money.of(6_000_000),
    manualBalance: Money.zero,
    cutoffDay: 15,
    dueDay: 25,
    createdAt: at('2026-01-01'),
    ...changes,
  });

export const purchase = (id: string, total: number, installments: number, boughtOn: string) =>
  new CardPurchase({
    id,
    cardId: 'nu',
    description: id,
    total: Money.of(total),
    installments,
    purchasedAt: at(boughtOn, 15),
    createdAt: at(boughtOn, 15),
  });

export const subscription = (changes: Partial<CardSubscriptionProps> = {}) =>
  new CardSubscription({
    id: 'netflix',
    cardId: 'nu',
    name: 'Netflix',
    amount: Money.of(44_900),
    frequency: 'monthly',
    chargeDay: 10,
    status: 'active',
    createdAt: at('2026-01-01'),
    ...changes,
  });

export const luz = new MonthlyService('luz', 'Luz / Energía', 'bolt');

export const paid = (...days: string[]) =>
  new Map([['luz', days.map((day) => ({ paidAt: at(day, 18), amount: Money.of(100_000) }))]]);

export const facts = (changes: Partial<NotificationFacts> = {}): NotificationFacts => ({
  cards: [],
  purchases: [],
  subscriptions: [],
  services: [],
  servicePayments: new Map(),
  ...changes,
});

/** What is planned of one kind, by id. */
export const planOf = (kind: PlannedNotification['content']['kind'], data: NotificationFacts, now: Moment) =>
  new Map(
    planNotifications(data, now)
      .filter(({ content }) => content.kind === kind)
      .map((item) => [item.id, item]),
  );
