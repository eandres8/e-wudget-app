import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { SqliteCreditCardRepository } from '@src/app/core/repositories/credit-card/sqlite-credit-card.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let repository: SqliteCreditCardRepository;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  repository = runInInjectionContext(injector, () => new SqliteCreditCardRepository());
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
    used: Money.of(100),
    cutoffDay: 15,
    dueDay: 2,
    createdAt: new Date(createdAt),
  });

test('adds a card and reads it back with its leading zeros', async () => {
  expect((await repository.add(card('c1', 1000))).isOk).toBe(true);

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => [item.id, item.last4, item.limit.pesos, item.used.pesos])).toEqual([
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
