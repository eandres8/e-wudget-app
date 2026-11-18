import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/movement/sqlite-movement.repository.ts';
import { SqliteGroupRepository } from '@src/app/core/repositories/group/sqlite-group.repository.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import { SqliteProfileRepository } from '@src/app/core/repositories/profile/sqlite-profile.repository.ts';
import { daysAgo, now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/core/gateways/app.database.ts';

const injector = () =>
  Injector.create({
    providers: [
      StorageService,
      { provide: MovementRepository, useClass: SqliteMovementRepository },
      { provide: GroupRepository, useClass: SqliteGroupRepository },
      { provide: ProfileRepository, useClass: SqliteProfileRepository },
      LedgerService,
      ProfileService,
    ],
  });

let restore: () => void;
beforeEach(() => (restore = openDatabasesWith(() => memoryDatabase())));
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const repo = <T>(type: new () => T): T => runInInjectionContext(injector(), () => new type());

const movement = (id: string, pesos: number, kind: 'income' | 'expense', occurredAt: Date) =>
  new Movement({
    id,
    concept: `Concepto ${id}`,
    amount: Money.of(pesos),
    kind,
    group: 'Mi Casa',
    detail: 'Detalle',
    icon: 'bolt',
    occurredAt,
  } satisfies MovementProps);

test('the migrations create the tables and seed nothing', async () => {
  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT * FROM movement')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM movement_group')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM monthly_service')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM app_setting')).toEqual([]);
  expect(await db.getAllAsync('SELECT * FROM profile')).toEqual([]);
});

/** Unwraps a successful Result, failing the test with its error otherwise. */
const unwrap = <T>(result: Result<T>): T => {
  if (!result.isOk) throw result.error;
  return result.data;
};

test('stores a movement and reads it back, newest first and limited', async () => {
  const repository = repo(SqliteMovementRepository);
  const old = movement('a', 1_000, 'expense', daysAgo(5, { hours: 9, minutes: 0 }));
  const recent = movement('b', 2_500, 'income', daysAgo(1, { hours: 8, minutes: 15 }));
  expect((await repository.add(old)).isOk).toBe(true);
  await repository.add(recent);

  const [latest] = unwrap(await repository.recent(1));
  expect(latest.id).toBe('b');
  expect(latest.amount.pesos).toBe(2_500);
  expect(latest.isIncome).toBe(true);
  expect(latest.occurredAt.getTime()).toBe(recent.occurredAt.getTime());
  expect(unwrap(await repository.recent(10))).toHaveLength(2);
});

test('balance totals everything and the month only counts this month', async () => {
  const repository = repo(SqliteMovementRepository);
  const current = now();
  const lastMonth = new Date(current.getFullYear(), current.getMonth() - 1, 15, 12, 0);
  await repository.add(movement('old-income', 10_000, 'income', lastMonth));
  await repository.add(movement('income', 3_000, 'income', current));
  await repository.add(movement('expense', 1_000, 'expense', current));

  const balance = unwrap(await repository.balance());
  expect(balance.total.pesos).toBe(12_000);
  expect(balance.monthlyIncome.pesos).toBe(3_000);
  expect(balance.monthlyExpense.pesos).toBe(1_000);
});

test('an empty ledger has a zero balance', async () => {
  const balance = unwrap(await repo(SqliteMovementRepository).balance());
  expect(balance.total.pesos).toBe(0);
  expect(balance.monthlyNet.pesos).toBe(0);
});

test('a duplicate id comes back as a failed Result, not an exception', async () => {
  const repository = repo(SqliteMovementRepository);
  await repository.add(movement('a', 1_000, 'expense', now()));

  const duplicate = await repository.add(movement('a', 1_000, 'expense', now()));
  expect(duplicate.isOk).toBe(false);
});

test('reads the groups once and serves them from the cache afterwards', async () => {
  const db = await appDatabase.ready();
  await db.runAsync("INSERT INTO movement_group VALUES ('home', 'Mi Casa', 'Residencia', 'home')");
  await db.runAsync("INSERT INTO movement_group VALUES ('family', 'Familia', 'Casa Padres', 'family_restroom')");
  await db.runAsync("INSERT INTO movement_group VALUES ('rental', 'Arriendo', 'Apto 302', 'apartment')");

  const repository = repo(SqliteGroupRepository);
  const first = unwrap(await repository.all());
  expect(first.map((group) => group.name)).toEqual(['Arriendo', 'Familia', 'Mi Casa']);

  await db.runAsync("INSERT INTO movement_group VALUES ('new', 'Nuevo', 'Otro', 'home')");
  expect(unwrap(await repository.all())).toBe(first);
});

test('reads the profile, and fails while there is none', async () => {
  const missing = await repo(SqliteProfileRepository).current();
  expect(missing.isOk).toBe(false);
  expect(missing.isOk ? undefined : missing.error.message).toBe('There is no profile yet');

  const db = await appDatabase.ready();
  await db.runAsync("INSERT INTO profile VALUES (1, 'Ada')");
  expect(unwrap(await repo(SqliteProfileRepository).current()).fullName).toBe('Ada');
});

test('services answer with a Result over the SQLite repositories', async () => {
  const ledger = runInInjectionContext(injector(), () => new LedgerService());
  const profile = runInInjectionContext(injector(), () => new ProfileService());

  expect(unwrap(await ledger.recentMovements(5))).toEqual([]);
  expect((await profile.currentProfile()).isOk).toBe(false);
});
