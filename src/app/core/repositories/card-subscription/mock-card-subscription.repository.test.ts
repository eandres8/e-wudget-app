import { expect, test } from 'vitest';

import { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { MockCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/mock-card-subscription.repository.ts';

const subscription = (id: string, cardId: string) => {
  const made = CardSubscription.register(
    { name: 'Netflix', amount: Money.of(10), frequency: 'monthly', chargeDay: 1 },
    id,
    cardId,
    new Date(1),
  );
  if (!made.isOk) throw made.error;
  return made.data;
};

test('adds, filters by card and updates; it offers no delete', async () => {
  const repository = new MockCardSubscriptionRepository();
  await repository.add(subscription('a', 'c1'));
  await repository.add(subscription('b', 'c2'));
  const cancelled = subscription('a', 'c1').cancel();
  if (!cancelled.isOk) throw cancelled.error;
  await repository.update(cancelled.data);

  const own = await repository.ofCard('c1');
  expect(own.isOk && own.data.map((item) => [item.id, item.status])).toEqual([['a', 'cancelled']]);
  expect('remove' in repository).toBe(false);
});

test('hands out a different id each time', () => {
  const repository = new MockCardSubscriptionRepository();
  expect(repository.nextId()).not.toBe(repository.nextId());
});
