import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { SqliteCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/sqlite-card-subscription.repository.ts';
import { SqliteCreditCardRepository } from '@src/app/core/repositories/credit-card/sqlite-credit-card.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let repository: SqliteCardSubscriptionRepository;

beforeEach(async () => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  repository = runInInjectionContext(injector, () => new SqliteCardSubscriptionRepository());
  const cards = runInInjectionContext(injector, () => new SqliteCreditCardRepository());
  await cards.add(
    new CreditCard({
      id: 'c1',
      name: 'c1',
      network: 'visa',
      last4: '0042',
      limit: Money.of(1000),
      manualBalance: Money.zero,
      cutoffDay: 15,
      dueDay: 2,
      createdAt: new Date(1),
    }),
  );
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const subscription = (id: string, createdAt: number, yearly = false) => {
  const made = CardSubscription.register(
    yearly
      ? { name: 'iCloud', amount: Money.of(154_800), frequency: 'yearly', chargeDay: 25, chargeMonth: 3 }
      : { name: 'Netflix', amount: Money.of(44_900), frequency: 'monthly', chargeDay: 10 },
    id,
    'c1',
    new Date(createdAt),
  );
  if (!made.isOk) throw made.error;
  return made.data;
};

test('reads subscriptions in order of registration, identical ones apart', async () => {
  await repository.add(subscription('b', 2000));
  await repository.add(subscription('a', 1000));
  await repository.add(subscription('c', 2000, true));

  const all = await repository.ofCard('c1');
  expect(all.isOk && all.data.map((item) => [item.id, item.chargeMonth])).toEqual([
    ['a', undefined],
    ['b', undefined],
    ['c', 3],
  ]);
});

test('a change of state is kept, with the rest of the data', async () => {
  await repository.add(subscription('a', 1));
  const suspended = subscription('a', 1).suspend();
  if (!suspended.isOk) throw suspended.error;

  await repository.update(suspended.data);

  const read = await repository.ofCard('c1');
  expect(read.isOk && read.data.map((item) => [item.status, item.name, item.amount.pesos])).toEqual([
    ['suspended', 'Netflix', 44_900],
  ]);
});

test('an edit from monthly to yearly keeps the month', async () => {
  await repository.add(subscription('a', 1));
  const edited = subscription('a', 1).update({
    name: 'Netflix',
    amount: Money.of(44_900),
    frequency: 'yearly',
    chargeDay: 10,
    chargeMonth: 6,
  });
  if (!edited.isOk) throw edited.error;

  await repository.update(edited.data);

  const read = await repository.ofCard('c1');
  expect(read.isOk && read.data[0].chargeMonth).toBe(6);
});

test('the repository offers no way to delete a subscription', () => {
  expect('remove' in repository).toBe(false);
});

test('hands out a different id each time', () => {
  expect(repository.nextId()).not.toBe(repository.nextId());
});
