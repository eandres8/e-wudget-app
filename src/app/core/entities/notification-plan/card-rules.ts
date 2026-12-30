import { CardAccount } from '@src/app/core/entities/card-account.ts';
import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import type {
  NotificationFacts,
  PlannedNotification,
  PlanWindow,
} from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { monthKey, monthlyDates, remindersOf } from '@src/app/core/entities/notification-plan/plan-dates.ts';
import { addDays, addMonths, differenceInCalendarDays, nextDayOfMonth, type Moment } from '@src/app/core/utils/calendar.ts';

/** The first payment day after a cutoff. */
const dueDateOf = (card: CreditCard, cutoff: Moment): Moment => nextDayOfMonth(card.dueDay, addDays(cutoff, 1));

const purchasesOf = (facts: NotificationFacts, card: CreditCard): readonly CardPurchase[] =>
  facts.purchases.filter((purchase) => purchase.cardId === card.id);

/** One per card and cutoff, the day before, with the balance as of the cutoff or today if it is to come. */
export function planCardCutoffs(facts: NotificationFacts, { from, to, now }: PlanWindow): readonly PlannedNotification[] {
  return facts.cards.flatMap((card) =>
    monthlyDates(card.cutoffDay, from, to).map((cutoffDate) => {
      const asOf = cutoffDate < now ? cutoffDate : now;
      const purchases = purchasesOf(facts, card).filter(
        (purchase) => differenceInCalendarDays(asOf, purchase.purchasedAt) >= 0,
      );
      return {
        id: `card-cutoff:${card.id}:${monthKey(cutoffDate)}`,
        eventOn: cutoffDate,
        reminders: remindersOf(cutoffDate, [1]),
        since: card.createdAt,
        content: {
          kind: 'card-cutoff' as const,
          cardId: card.id,
          cardName: card.name,
          last4: card.last4,
          cutoffDate,
          dueDate: dueDateOf(card, cutoffDate),
          balance: CardAccount.of(card, purchases, asOf).used,
        },
      };
    }),
  );
}

/** What a purchase bills on a cutoff: what it stops owing that day, the last rounding included. */
const billedOn = (purchase: CardPurchase, cutoffDay: number, cutoff: Moment): Money =>
  purchase.pending(cutoffDay, addDays(cutoff, -1)).minus(purchase.pending(cutoffDay, cutoff));

/**
 * One per card and cutoff that bills installments, with their sum. Its id names the month of the
 * cutoff: two cutoffs can be due in the same month.
 */
export function planCardPayments(facts: NotificationFacts, { from, to }: PlanWindow): readonly PlannedNotification[] {
  return facts.cards.flatMap((card) => {
    const purchases = purchasesOf(facts, card);
    // A cutoff before the window can be due inside it, up to two calendar months later.
    return monthlyDates(card.cutoffDay, addMonths(from, -2), to).flatMap((cutoff): PlannedNotification[] => {
      const billed = purchases
        .map((purchase) => ({ purchase, amount: billedOn(purchase, card.cutoffDay, cutoff) }))
        .filter(({ amount }) => amount.isPositive);
      if (billed.length === 0) return [];

      const dueDate = dueDateOf(card, cutoff);
      return [
        {
          id: `card-payment:${card.id}:${monthKey(cutoff)}`,
          eventOn: dueDate,
          reminders: remindersOf(dueDate, [3, 0]),
          since: new Date(Math.min(...billed.map(({ purchase }) => purchase.createdAt.getTime()))),
          content: {
            kind: 'card-payment',
            cardId: card.id,
            cardName: card.name,
            last4: card.last4,
            dueDate,
            amount: billed.reduce((total, { amount }) => total.plus(amount), Money.zero),
            purchases: billed.length,
          },
        },
      ];
    });
  });
}
