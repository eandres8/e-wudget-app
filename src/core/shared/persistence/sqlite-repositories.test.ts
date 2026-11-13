import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { LedgerService } from '../../ledger/application/ledger.service.ts';
import { Money } from '../../ledger/domain/money.ts';
import { Movement, type MovementProps } from '../../ledger/domain/movement.ts';
import { MovementRepository } from '../../ledger/domain/movement.repository.ts';
import { PlaceRepository } from '../../ledger/domain/place.repository.ts';
import { SqliteMovementRepository } from '../../ledger/infrastructure/sqlite-movement.repository.ts';
import { SqlitePlaceRepository } from '../../ledger/infrastructure/sqlite-place.repository.ts';
import { ProfileService } from '../../profile/application/profile.service.ts';
import { ProfileRepository } from '../../profile/domain/profile.repository.ts';
import { SqliteProfileRepository } from '../../profile/infrastructure/sqlite-profile.repository.ts';
import { daysAgo, now } from '../time/calendar.ts';
import type { Fail, Ok } from '../../utils/types/result.type.ts';
import { appDatabase } from './app.database.ts';

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const movement = (id: string, pesos: number, kind: 'income' | 'expense', occurredAt: Date) =>
  new Movement({
    id,
    concept: `Concepto ${id}`,
    amount: Money.of(pesos),
    kind,
    place: 'Mi Casa',
    detail: 'Detalle',
    icon: 'bolt',
    occurredAt,
  } satisfies MovementProps);

test('the migration creates empty tables', async () => {
  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT * FROM movement')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM place')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM profile')).toEqual([]);
});

test('stores a movement and reads it back, newest first and limited', async () => {
  const repository = new SqliteMovementRepository();
  const old = movement('a', 1_000, 'expense', daysAgo(5, { hours: 9, minutes: 0 }));
  const recent = movement('b', 2_500, 'income', daysAgo(1, { hours: 8, minutes: 15 }));
  await repository.add(old);
  await repository.add(recent);

  const [latest] = await repository.recent(1);
  expect(latest.id).toBe('b');
  expect(latest.amount.pesos).toBe(2_500);
  expect(latest.isIncome).toBe(true);
  expect(latest.occurredAt.getTime()).toBe(recent.occurredAt.getTime());
  expect(await repository.recent(10)).toHaveLength(2);
});

test('balance totals everything and the month only counts this month', async () => {
  const repository = new SqliteMovementRepository();
  const current = now();
  const lastMonth = new Date(current.getFullYear(), current.getMonth() - 1, 15, 12, 0);
  await repository.add(movement('old-income', 10_000, 'income', lastMonth));
  await repository.add(movement('income', 3_000, 'income', current));
  await repository.add(movement('expense', 1_000, 'expense', current));

  const balance = await repository.balance();
  expect(balance.total.pesos).toBe(12_000);
  expect(balance.monthlyIncome.pesos).toBe(3_000);
  expect(balance.monthlyExpense.pesos).toBe(1_000);
});

test('an empty ledger has a zero balance', async () => {
  const balance = await new SqliteMovementRepository().balance();
  expect(balance.total.pesos).toBe(0);
  expect(balance.monthlyNet.pesos).toBe(0);
});

test('rejects a duplicate id at the schema', async () => {
  const repository = new SqliteMovementRepository();
  await repository.add(movement('a', 1_000, 'expense', now()));
  await expect(repository.add(movement('a', 1_000, 'expense', now()))).rejects.toThrow();
});

test('reads places and the profile from their tables', async () => {
  const db = await appDatabase.ready();
  await db.runAsync("INSERT INTO place VALUES ('home', 'Mi Casa', 'Residencia', 'home')");
  await db.runAsync("INSERT INTO profile VALUES (1, 'Ada')");

  const [place] = await new SqlitePlaceRepository().all();
  expect(place.name).toBe('Mi Casa');
  expect((await new SqliteProfileRepository().current()).fullName).toBe('Ada');
});

test('services answer with a Result, also when the profile is missing', async () => {
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useClass: SqliteMovementRepository },
      { provide: PlaceRepository, useClass: SqlitePlaceRepository },
      { provide: ProfileRepository, useClass: SqliteProfileRepository },
    ],
  });
  const ledger = runInInjectionContext(injector, () => new LedgerService());
  const profile = runInInjectionContext(injector, () => new ProfileService());

  const movements = await ledger.recentMovements(5);
  expect(movements.isOk).toBe(true);
  expect((movements as Ok<readonly Movement[]>).data).toEqual([]);

  const missing = await profile.currentProfile();
  expect(missing.isOk).toBe(false);
  expect((missing as Fail).error.message).toBe('There is no profile yet');
});
