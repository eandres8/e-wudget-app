import { expect, test } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { at, card, facts, subscription } from '@src/app/core/entities/notification-plan/notification-plan.fixtures.ts';
import { planNotifications, type PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { reconcileInbox } from '@src/app/core/entities/notification-plan/reconcile-inbox.ts';

const now = at('2026-12-10', 10);
const NONE = { added: [], updated: [], removedIds: [] };

const planned = (amount: number, day: string, since = '2026-01-01', sinceHour = 0): PlannedNotification => ({
  id: `n:${day}`,
  eventOn: at(day),
  reminders: [at(day, 9)],
  since: at(since, sinceHour),
  content: {
    kind: 'subscription-charge',
    subscriptionId: 'netflix',
    subscriptionName: 'Netflix',
    cardId: 'nu',
    cardName: 'Nu',
    last4: '0042',
    amount: Money.of(amount),
    chargedAt: at(day),
  },
});

const stored = (item: PlannedNotification, isRead = false) => {
  const made = AppNotification.of({ id: item.id, occurredAt: item.reminders[0], isRead }, item.content);
  if (!made.isOk) throw made.error;
  return made.data;
};

test('one whose first reminder has passed is added unread, at that moment', () => {
  const { added } = reconcileInbox([], [planned(1, '2026-12-10')], now);

  expect(added.map(({ id, occurredAt, isRead }) => [id, occurredAt, isRead])).toEqual([
    ['n:2026-12-10', at('2026-12-10', 9), false],
  ]);
});

test('one recorded after its first reminder is added at the moment of recording', () => {
  const { added } = reconcileInbox([], [planned(1, '2026-12-10', '2026-12-10', 10)], now);

  expect(added[0].occurredAt).toEqual(now);
});

test('one whose first reminder is to come is not added yet', () => {
  expect(reconcileInbox([], [planned(1, '2026-12-11')], now)).toEqual(NONE);
});

test('one of today or to come follows the plan, keeping its read state and moment', () => {
  const before = stored(planned(44_900, '2026-12-10'), true);

  const changes = reconcileInbox([before], [planned(49_900, '2026-12-10')], now);

  expect(changes.updated).toHaveLength(1);
  const [after] = changes.updated;
  expect([after.isRead, after.occurredAt]).toEqual([true, before.occurredAt]);
  expect(after.content).toMatchObject({ amount: Money.of(49_900) });
  expect([changes.added, changes.removedIds]).toEqual([[], []]);
});

test('one that already agrees with the plan changes nothing', () => {
  expect(reconcileInbox([stored(planned(1, '2026-12-10'))], [planned(1, '2026-12-10')], now)).toEqual(NONE);
});

test('one of today or to come that is no longer planned is removed', () => {
  expect(reconcileInbox([stored(planned(1, '2026-12-10'))], [], now).removedIds).toEqual(['n:2026-12-10']);
});

test('one already past is left as it was told, changed or gone', () => {
  const past = stored(planned(44_900, '2026-12-03'));

  expect(reconcileInbox([past], [planned(49_900, '2026-12-03')], now)).toEqual(NONE);
  expect(reconcileInbox([past], [], now)).toEqual(NONE);
});

test('one is deleted once more than 90 days have passed', () => {
  const days = ['2026-09-10', '2026-09-11'].map((day) => stored(planned(1, day)));

  // 91 and 90 days before 10 December.
  expect(reconcileInbox(days, [], now).removedIds).toEqual(['n:2026-09-10']);
});

test('reconciling a second time with a real plan changes nothing', () => {
  const plan = planNotifications(facts({ cards: [card()], subscriptions: [subscription()] }), now);
  const first = reconcileInbox([], plan, now);

  expect(first.added.length).toBeGreaterThan(0);
  expect(reconcileInbox(first.added, plan, now)).toEqual(NONE);
});
