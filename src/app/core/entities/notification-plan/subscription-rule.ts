import type {
  NotificationFacts,
  PlannedNotification,
  PlanWindow,
} from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { monthKey, monthlyDates, remindersOf } from '@src/app/core/entities/notification-plan/plan-dates.ts';

/** One per charge of each active subscription, on its day; a yearly one only in its month. */
export function planSubscriptionCharges(
  facts: NotificationFacts,
  { from, to }: PlanWindow,
): readonly PlannedNotification[] {
  return facts.subscriptions.flatMap((subscription): PlannedNotification[] => {
    const card = facts.cards.find((candidate) => candidate.id === subscription.cardId);
    if (!card || subscription.status !== 'active') return [];

    return monthlyDates(subscription.chargeDay, from, to)
      .filter((date) => subscription.frequency === 'monthly' || date.getMonth() + 1 === subscription.chargeMonth)
      .map((chargedAt) => ({
        id: `subscription-charge:${subscription.id}:${monthKey(chargedAt)}`,
        eventOn: chargedAt,
        reminders: remindersOf(chargedAt, [0]),
        since: subscription.createdAt,
        content: {
          kind: 'subscription-charge',
          subscriptionId: subscription.id,
          subscriptionName: subscription.name,
          cardId: card.id,
          cardName: card.name,
          last4: card.last4,
          amount: subscription.amount,
          chargedAt,
        },
      }));
  });
}
