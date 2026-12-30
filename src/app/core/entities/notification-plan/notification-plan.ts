import type { NotificationContent } from '@src/app/core/entities/app-notification.ts';
import type { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import type { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import type { CreditCard } from '@src/app/core/entities/credit-card.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { planCardCutoffs, planCardPayments } from '@src/app/core/entities/notification-plan/card-rules.ts';
import { planServicesDue } from '@src/app/core/entities/notification-plan/service-rule.ts';
import { planSubscriptionCharges } from '@src/app/core/entities/notification-plan/subscription-rule.ts';
import type { ServicePayment } from '@src/app/core/entities/service-payment-estimate.ts';
import { addDays, atTime, differenceInCalendarDays, type Moment } from '@src/app/core/utils/calendar.ts';

/** How far back a fact is still worth telling, and how far ahead reminders are left ready. */
const DAYS_BACK = 30;
const DAYS_AHEAD = 60;
/** The longest a reminder comes before its fact. */
const LONGEST_NOTICE = 3;

/** What the user has recorded, from which every notification follows. */
export interface NotificationFacts {
  cards: readonly CreditCard[];
  purchases: readonly CardPurchase[];
  subscriptions: readonly CardSubscription[];
  services: readonly MonthlyService[];
  /** By service id. */
  servicePayments: ReadonlyMap<string, readonly ServicePayment[]>;
}

/** The days the facts to plan fall in, both included, and the moment it is planned. */
export interface PlanWindow {
  from: Moment;
  to: Moment;
  now: Moment;
}

/** A notification that should exist. Its id is the same every time the same fact is planned. */
export interface PlannedNotification {
  id: string;
  /** The day of the fact. */
  eventOn: Moment;
  /** When the user is told, in order. The first one puts it in the list. */
  reminders: readonly Moment[];
  /** When the datum it comes from was recorded: nothing earlier is told. */
  since: Moment;
  content: NotificationContent;
}

/** One time the system tells about a planned notification. */
export interface PlannedReminder {
  /** `<notification id>#<n>`. */
  id: string;
  at: Moment;
  content: NotificationContent;
}

/**
 * Every notification that should exist at `now`. A pure function of the data and the date, so
 * planning again changes nothing.
 */
export function planNotifications(facts: NotificationFacts, now: Moment): readonly PlannedNotification[] {
  const window: PlanWindow = {
    from: atTime(addDays(now, -DAYS_BACK), { hours: 0, minutes: 0 }),
    // A fact just past the horizon can have its first reminder inside it.
    to: atTime(addDays(now, DAYS_AHEAD + LONGEST_NOTICE), { hours: 0, minutes: 0 }),
    now,
  };
  return [planCardCutoffs, planCardPayments, planServicesDue, planSubscriptionCharges]
    .flatMap((rule) => rule(facts, window))
    .filter(
      ({ eventOn, since }) =>
        eventOn >= window.from && eventOn <= window.to && differenceInCalendarDays(eventOn, since) >= 0,
    );
}

/** The reminders still to come within the horizon, the nearest first. */
export function upcomingReminders(planned: readonly PlannedNotification[], now: Moment): readonly PlannedReminder[] {
  const horizon = addDays(now, DAYS_AHEAD);
  return planned
    .flatMap(({ id, reminders, content }) => reminders.map((at, index) => ({ id: `${id}#${index}`, at, content })))
    .filter(({ at }) => at > now && at <= horizon)
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}
