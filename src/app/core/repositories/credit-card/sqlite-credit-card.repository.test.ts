import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CardSubscription } from '@src/app/core/entities/card-subscription.ts';
import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { SqliteCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/sqlite-card-purchase.repository.ts';
import { SqliteCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/sqlite-card-subscription.repository.ts';
import { SqliteCreditCardRepository } from '@src/app/core/repositories/credit-card/sqlite-credit-card.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let storage: StorageService;
let repository: SqliteCreditCardRepository;
let purchases: SqliteCardPurchaseRepository;
let subscriptions: SqliteCardSubscriptionRepository;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  storage = injector.get(StorageService);
  repository = runInInjectionContext(injector, () => new SqliteCreditCardRepository());
  purchases = runInInjectionContext(injector, () => new SqliteCardPurchaseRepository());
  subscriptions = runInInjectionContext(injector, () => new SqliteCardSubscriptionRepository());
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const card = (id: string, createdAt: number, changes: { limit?: number } = {}) =>
  new CreditCard({
    id,
    name: 'Nu',
    network: 'visa',
    last4: '0042',
    limit: Money.of(changes.limit ?? 1_000_000),
    manualBalance: Money.of(100),
    cutoffDay: 15,
    dueDay: 2,
    createdAt: new Date(createdAt),
  });

test('adds a card and reads it back with its leading zeros', async () => {
  expect((await repository.add(card('c1', 1000))).isOk).toBe(true);

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => [item.id, item.last4, item.limit.pesos, item.manualBalance.pesos])).toEqual([
    ['c1', '0042', 1_000_000, 100],
  ]);
});

test('reads in the order of registration, and equal cards stay apart', async () => {
  await repository.add(card('b', 2000));
  await repository.add(card('a', 1000));
  await repository.add(card('c', 2000));

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => item.id)).toEqual(['a', 'b', 'c']);
});

test('hands out a different id each time', () => {
  expect(repository.nextId()).not.toBe(repository.nextId());
});

test('a write the database refuses is a failed result', async () => {
  const result = await repository.add(card('c1', 1000, { limit: 0 }));

  expect(result.isOk).toBe(false);
  const all = await repository.all();
  expect(all.isOk && all.data).toEqual([]);
});

test('finds a card by id, and a missing one is undefined', async () => {
  await repository.add(card('c1', 1000));

  const found = await repository.byId('c1');
  const missing = await repository.byId('nope');
  expect(found.isOk && found.data?.id).toBe('c1');
  expect(missing.isOk && missing.data).toBeUndefined();
});

test('updates the terms of a card and keeps its creation date', async () => {
  await repository.add(card('c1', 1000));
  const edited = card('c1', 1000, { limit: 9_000_000 }).update({
    name: 'Nu 2',
    network: 'amex',
    last4: '1007',
    limit: Money.of(9_000_000),
    manualBalance: Money.of(5),
    cutoffDay: 20,
    dueDay: 3,
  });
  if (!edited.isOk) throw edited.error;

  expect((await repository.update(edited.data)).isOk).toBe(true);

  const read = await repository.byId('c1');
  expect(
    read.isOk && read.data && [read.data.name, read.data.network, read.data.limit.pesos, read.data.manualBalance.pesos, read.data.createdAt.getTime()],
  ).toEqual(['Nu 2', 'amex', 9_000_000, 5, 1000]);
});

const purchase = (id: string, cardId: string) => {
  const made = CardPurchase.register({ description: 'TV', installments: 3, total: Money.of(900) }, id, cardId, new Date(1));
  if (!made.isOk) throw made.error;
  return made.data;
};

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

const count = async (table: string) =>
  (await storage.first<{ total: number }>(`SELECT COUNT(*) AS total FROM ${table}`));

test('removing a card removes its purchases and subscriptions, and only its own', async () => {
  await repository.add(card('c1', 1000));
  await repository.add(card('c2', 2000));
  await purchases.add(purchase('p1', 'c1'));
  await purchases.add(purchase('p2', 'c2'));
  await subscriptions.add(subscription('s1', 'c1'));
  await subscriptions.add(subscription('s2', 'c2'));

  expect((await repository.remove('c1')).isOk).toBe(true);

  const left = await repository.all();
  expect(left.isOk && left.data.map((item) => item.id)).toEqual(['c2']);
  const rest = await purchases.all();
  expect(rest.isOk && rest.data.map((item) => item.id)).toEqual(['p2']);
  const subs = await subscriptions.ofCard('c1');
  expect(subs.isOk && subs.data).toEqual([]);
  const remaining = await count('card_subscription');
  expect(remaining.isOk && remaining.data).toEqual({ total: 1 });
});

test('a failure while removing leaves the card, its purchases and its subscriptions', async () => {
  await repository.add(card('c1', 1000));
  await purchases.add(purchase('p1', 'c1'));
  await subscriptions.add(subscription('s1', 'c1'));
  // A trigger makes the last statement of the transaction fail.
  await storage.run(`CREATE TRIGGER refuse BEFORE DELETE ON credit_card BEGIN SELECT RAISE(ABORT, 'no'); END`);

  expect((await repository.remove('c1')).isOk).toBe(false);

  expect((await repository.byId('c1')).isOk).toBe(true);
  const kept = await purchases.ofCard('c1');
  const keptSubs = await subscriptions.ofCard('c1');
  expect([kept.isOk && kept.data.length, keptSubs.isOk && keptSubs.data.length]).toEqual([1, 1]);
});
