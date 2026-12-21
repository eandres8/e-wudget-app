import { expect, test } from 'vitest';

import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { toCardPurchase, toCardPurchaseModel } from '@src/app/core/models/card-purchase.model.ts';
import { toCardSubscription, toCardSubscriptionModel } from '@src/app/core/models/card-subscription.model.ts';

test('a purchase survives the round trip', () => {
  const made = CardPurchase.register(
    { description: 'MacBook', installments: 12, total: Money.of(4_560_000) },
    'p1',
    'c1',
    new Date(5000),
  );
  if (!made.isOk) throw made.error;

  const model = toCardPurchaseModel(made.data);
  const back = toCardPurchase(model);

  expect(model).toMatchObject({ card_id: 'c1', name: 'MacBook', total: 4_560_000, purchased_at: 5000 });
  expect([back.id, back.cardId, back.description, back.installments, back.total.pesos]).toEqual([
    'p1',
    'c1',
    'MacBook',
    12,
    4_560_000,
  ]);
  expect([back.purchasedAt.getTime(), back.createdAt.getTime()]).toEqual([5000, 5000]);
});

test('a monthly subscription is stored without a month and a yearly one keeps it', () => {
  const monthly = CardSubscription.register(
    { name: 'Netflix', amount: Money.of(44_900), frequency: 'monthly', chargeDay: 10 },
    's1',
    'c1',
    new Date(1),
  );
  const yearly = CardSubscription.register(
    { name: 'iCloud', amount: Money.of(154_800), frequency: 'yearly', chargeDay: 25, chargeMonth: 3 },
    's2',
    'c1',
    new Date(1),
  );
  if (!monthly.isOk || !yearly.isOk) throw new Error('invalid fixture');

  expect(toCardSubscriptionModel(monthly.data).charge_month).toBeNull();
  expect(toCardSubscription(toCardSubscriptionModel(monthly.data)).chargeMonth).toBeUndefined();
  const back = toCardSubscription(toCardSubscriptionModel(yearly.data));
  expect([back.chargeMonth, back.chargeDay, back.frequency, back.status, back.amount.pesos]).toEqual([
    3,
    25,
    'yearly',
    'active',
    154_800,
  ]);
});

test('a state change survives the round trip', () => {
  const made = CardSubscription.register(
    { name: 'Netflix', amount: Money.of(44_900), frequency: 'monthly', chargeDay: 10 },
    's1',
    'c1',
    new Date(1),
  );
  if (!made.isOk) throw made.error;
  const suspended = made.data.suspend();
  if (!suspended.isOk) throw suspended.error;

  expect(toCardSubscription(toCardSubscriptionModel(suspended.data)).status).toBe('suspended');
});
