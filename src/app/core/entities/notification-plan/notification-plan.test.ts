import { expect, test } from 'vitest';
import {
  at,
  card,
  facts,
  luz,
  paid,
  planOf,
  purchase,
  subscription,
} from '@src/app/core/entities/notification-plan/notification-plan.fixtures.ts';
import { planNotifications, upcomingReminders } from '@src/app/core/entities/notification-plan/notification-plan.ts';

const now = at('2026-12-18', 10);
const everything = facts({
  cards: [card()],
  purchases: [purchase('tv', 300_000, 3, '2026-12-01')],
  subscriptions: [subscription()],
  services: [luz],
  servicePayments: paid('2026-12-01'),
});

test('without data nothing is planned', () => {
  expect(planNotifications(facts(), now)).toEqual([]);
});

test('planning twice gives the same, with no repeated id', () => {
  const ids = planNotifications(everything, now).map(({ id }) => id);

  expect(planNotifications(everything, now).map(({ id }) => id)).toEqual(ids);
  expect(new Set(ids).size).toBe(ids.length);
});

test('a cutoff of 3 days ago is planned, and one before the card was recorded is not', () => {
  const old = planOf('card-cutoff', facts({ cards: [card()] }), now);
  const recorded = planOf('card-cutoff', facts({ cards: [card({ cutoffDay: 13, createdAt: now })] }), now);

  expect(old.has('card-cutoff:nu:2026-12')).toBe(true);
  expect([...recorded.keys()]).toEqual(['card-cutoff:nu:2027-01', 'card-cutoff:nu:2027-02']);
});

test('goes back 30 days and no further', () => {
  const on = (day: number) => [...planOf('card-cutoff', facts({ cards: [card({ cutoffDay: day })] }), now).keys()];

  expect(on(18)).toContain('card-cutoff:nu:2026-11');
  expect(on(17)).not.toContain('card-cutoff:nu:2026-11');
});

test('the reminders are the ones to come within 60 days, the nearest first', () => {
  const reminders = upcomingReminders(planNotifications(everything, now), now);
  const times = reminders.map(({ at: time }) => time.getTime());

  expect(times).toEqual([...times].sort((a, b) => a - b));
  expect(times[0]).toBeGreaterThan(now.getTime());
  expect(times.at(-1)).toBeLessThanOrEqual(at('2027-02-16', 10).getTime());
  expect(reminders.map(({ id }) => id)).toContain('card-payment:nu:2026-12#1');
});

test('a reminder inside the horizon counts even when its fact is past it', () => {
  // 16 February is day 60; the payment is on the 18th and its first reminder on the 15th.
  const data = facts({ cards: [card({ cutoffDay: 5, dueDay: 18 })], purchases: [purchase('tv', 300_000, 3, '2026-12-10')] });
  const ids = upcomingReminders(planNotifications(data, now), now).map(({ id }) => id);

  expect(ids).toContain('card-payment:nu:2027-02#0');
  expect(ids).not.toContain('card-payment:nu:2027-02#1');
});
