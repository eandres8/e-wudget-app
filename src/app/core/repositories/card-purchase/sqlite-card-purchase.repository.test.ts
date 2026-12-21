import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { SqliteCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/sqlite-card-purchase.repository.ts';
import { SqliteCreditCardRepository } from '@src/app/core/repositories/credit-card/sqlite-credit-card.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let repository: SqliteCardPurchaseRepository;

beforeEach(async () => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  repository = runInInjectionContext(injector, () => new SqliteCardPurchaseRepository());
  const cards = runInInjectionContext(injector, () => new SqliteCreditCardRepository());
  for (const id of ['c1', 'c2']) {
    await cards.add(
      new CreditCard({
        id,
        name: id,
        network: 'visa',
        last4: '0042',
        limit: Money.of(1000),
        manualBalance: Money.zero,
        cutoffDay: 15,
        dueDay: 2,
        createdAt: new Date(1),
      }),
    );
  }
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const purchase = (id: string, cardId: string, createdAt: number, description = 'TV') => {
  const made = CardPurchase.register(
    { description, installments: 3, total: Money.of(900) },
    id,
    cardId,
    new Date(createdAt),
  );
  if (!made.isOk) throw made.error;
  return made.data;
};

test('reads purchases in order of registration, and identical ones stay apart', async () => {
  await repository.add(purchase('b', 'c1', 2000));
  await repository.add(purchase('a', 'c1', 1000));
  await repository.add(purchase('c', 'c1', 2000));

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => item.id)).toEqual(['a', 'b', 'c']);
});

test('reads the purchases of one card', async () => {
  await repository.add(purchase('a', 'c1', 1));
  await repository.add(purchase('b', 'c2', 2));

  const own = await repository.ofCard('c2');
  expect(own.isOk && own.data.map((item) => item.id)).toEqual(['b']);
});

test('updates a purchase and keeps its date', async () => {
  await repository.add(purchase('a', 'c1', 1000));
  const edited = purchase('a', 'c1', 1000).update({ description: 'Nuevo', installments: 6, total: Money.of(1200) });
  if (!edited.isOk) throw edited.error;

  await repository.update(edited.data);

  const result = await repository.ofCard('c1');
  if (!result.isOk) throw result.error;
  const [read] = result.data;
  expect([read.description, read.installments, read.total.pesos, read.purchasedAt.getTime()]).toEqual([
    'Nuevo',
    6,
    1200,
    1000,
  ]);
});

test('removes a purchase', async () => {
  await repository.add(purchase('a', 'c1', 1));
  await repository.add(purchase('b', 'c1', 2));

  await repository.remove('a');

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => item.id)).toEqual(['b']);
});

test('refuses a purchase of a card that does not exist', async () => {
  expect((await repository.add(purchase('a', 'missing', 1))).isOk).toBe(false);
});

test('hands out a different id each time', () => {
  expect(repository.nextId()).not.toBe(repository.nextId());
});
