import { describe, expect, test } from 'vitest';

import { CardSubscription, type CardSubscriptionTerms } from '@src/app/core/entities/card-subscription.ts';
import { Money } from '@src/app/core/entities/money.ts';

const at = new Date(2026, 11, 15);

const terms = (changes: Partial<CardSubscriptionTerms> = {}): CardSubscriptionTerms => ({
  name: 'Netflix Plan Estándar',
  amount: Money.of(44_900),
  frequency: 'monthly',
  chargeDay: 10,
  ...changes,
});

const subscription = (changes: Partial<CardSubscriptionTerms> = {}): CardSubscription => {
  const result = CardSubscription.register(terms(changes), 's1', 'c1', at);
  if (!result.isOk) throw result.error;
  return result.data;
};

const ok = (result: ReturnType<CardSubscription['suspend']>): CardSubscription => {
  if (!result.isOk) throw result.error;
  return result.data;
};

describe('registering', () => {
  test('starts active', () => {
    const made = subscription();

    expect([made.id, made.cardId, made.status, made.createdAt]).toEqual(['s1', 'c1', 'active', at]);
  });

  test('a yearly subscription keeps its month', () => {
    const made = subscription({ frequency: 'yearly', chargeMonth: 3, chargeDay: 25 });

    expect([made.frequency, made.chargeMonth, made.chargeDay]).toEqual(['yearly', 3, 25]);
  });

  test('a monthly subscription drops the month', () => {
    expect(subscription({ chargeMonth: 3 }).chargeMonth).toBeUndefined();
  });

  test.each([
    ['a blank name', { name: ' ' }],
    ['a zero amount', { amount: Money.zero }],
    ['a day of 0', { chargeDay: 0 }],
    ['a day of 32', { chargeDay: 32 }],
    ['a missing day', { chargeDay: Number.NaN }],
    ['a yearly one without month', { frequency: 'yearly' as const }],
    ['a yearly one with month 13', { frequency: 'yearly' as const, chargeMonth: 13 }],
    ['an unknown frequency', { frequency: 'weekly' as never }],
  ])('refuses %s', (_, changes) => {
    expect(CardSubscription.register(terms(changes), 's1', 'c1', at).isOk).toBe(false);
    expect(subscription().update(terms(changes)).isOk).toBe(false);
  });

  test('an update keeps the state', () => {
    const updated = ok(ok(subscription().suspend()).update(terms({ amount: Money.of(49_900) })));

    expect([updated.status, updated.amount.pesos]).toEqual(['suspended', 49_900]);
  });
});

describe('life cycle', () => {
  test('suspends and resumes', () => {
    const suspended = ok(subscription().suspend());

    expect(suspended.status).toBe('suspended');
    expect(ok(suspended.resume()).status).toBe('active');
  });

  test('cancels from active and from suspended, and reactivates', () => {
    expect(ok(subscription().cancel()).status).toBe('cancelled');
    expect(ok(ok(subscription().suspend()).cancel()).status).toBe('cancelled');
    expect(ok(ok(subscription().cancel()).reactivate()).status).toBe('active');
  });

  test('refuses a change from a state that does not allow it', () => {
    const active = subscription();
    const suspended = ok(active.suspend());
    const cancelled = ok(active.cancel());

    expect([
      active.resume().isOk,
      active.reactivate().isOk,
      suspended.suspend().isOk,
      suspended.reactivate().isOk,
      cancelled.suspend().isOk,
      cancelled.resume().isOk,
      cancelled.cancel().isOk,
    ]).toEqual([false, false, false, false, false, false, false]);
  });

  test('a change of state keeps the data and does not touch the original', () => {
    const active = subscription({ frequency: 'yearly', chargeMonth: 3 });
    const cancelled = ok(active.cancel());

    expect([cancelled.name, cancelled.amount.pesos, cancelled.chargeDay, cancelled.chargeMonth, cancelled.id]).toEqual(
      [active.name, 44_900, 10, 3, 's1'],
    );
    expect(active.status).toBe('active');
  });
});
