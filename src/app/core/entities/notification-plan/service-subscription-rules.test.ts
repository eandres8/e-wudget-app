import { expect, test } from 'vitest';
import {
  at,
  card,
  facts,
  luz,
  paid,
  planOf,
  subscription,
} from '@src/app/core/entities/notification-plan/notification-plan.fixtures.ts';

const now = at('2026-12-01', 10);
const ids = (plan: Map<string, unknown>) => [...plan.keys()];

test('a service is told 3 days before and on the day its next payment is estimated', () => {
  const plan = planOf('service-due', facts({ services: [luz], servicePayments: paid('2026-11-24', '2026-10-24') }), now);

  expect(ids(plan)).toEqual(['service-due:luz:2026-12']);
  expect(plan.get('service-due:luz:2026-12')?.reminders).toEqual([at('2026-12-21', 9), at('2026-12-24', 9)]);
});

test('paying early replaces it by the following one', () => {
  const data = facts({ services: [luz], servicePayments: paid('2026-12-22', '2026-11-24') });
  const plan = planOf('service-due', data, at('2026-12-22', 19));

  expect(ids(plan)).toEqual(['service-due:luz:2027-01']);
  expect(plan.get('service-due:luz:2027-01')?.reminders).toEqual([at('2027-01-19', 9), at('2027-01-22', 9)]);
});

test('once the estimate passes there is nothing more until another payment', () => {
  const data = facts({ services: [luz], servicePayments: paid('2026-11-24') });

  expect(ids(planOf('service-due', data, at('2027-01-10')))).toEqual(['service-due:luz:2026-12']);
  expect(ids(planOf('service-due', data, at('2027-03-10')))).toEqual([]);
});

test('a service without payments is not told', () => {
  expect(planOf('service-due', facts({ services: [luz] }), now).size).toBe(0);
});

test('a monthly subscription is told on each charge day at 9:00 am', () => {
  const plan = planOf('subscription-charge', facts({ cards: [card()], subscriptions: [subscription()] }), now);

  expect(ids(plan)).toEqual(['2026-11', '2026-12', '2027-01'].map((month) => `subscription-charge:netflix:${month}`));
  expect(plan.get('subscription-charge:netflix:2026-12')?.reminders).toEqual([at('2026-12-10', 9)]);
});

test('a yearly subscription is told only in its month', () => {
  const yearly = subscription({ frequency: 'yearly', chargeMonth: 3 });
  const data = facts({ cards: [card()], subscriptions: [yearly] });

  expect(ids(planOf('subscription-charge', data, at('2027-02-01')))).toEqual(['subscription-charge:netflix:2027-03']);
  expect(ids(planOf('subscription-charge', data, at('2027-05-01')))).toEqual([]);
});

test.each(['suspended', 'cancelled'] as const)('a %s subscription is not told', (status) => {
  const data = facts({ cards: [card()], subscriptions: [subscription({ status })] });

  expect(planOf('subscription-charge', data, now).size).toBe(0);
});
