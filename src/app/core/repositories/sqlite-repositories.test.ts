import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/movement/sqlite-movement.repository.ts';
import { SqliteGroupRepository } from '@src/app/core/repositories/group/sqlite-group.repository.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import { SqliteProfileRepository } from '@src/app/core/repositories/profile/sqlite-profile.repository.ts';
import { moment, now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

const injector = () =>
  Injector.create({
    providers: [
      StorageService,
      DatabaseGeneration,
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

const movement = (
  id: string,
  pesos: number,
  kind: 'income' | 'expense',
  occurredAt: Date,
  group = 'Mi Casa',
) =>
  new Movement({
    id,
    concept: `Concepto ${id}`,
    amount: Money.of(pesos),
    kind,
    group,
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

const november = Period.from(2026, 11);
const on = (day: number, month = 11) => moment({ year: 2026, month, day, hours: 9 });

test('stores a movement and reads it back with every field', async () => {
  const repository = repo(SqliteMovementRepository);
  const stored = movement('b', 2_500, 'income', on(8));
  expect((await repository.add(stored)).isOk).toBe(true);

  const [read] = unwrap(await repository.inPeriod(november, MovementFilter.none));
  expect(read.id).toBe('b');
  expect(read.amount.pesos).toBe(2_500);
  expect(read.isIncome).toBe(true);
  expect(read.occurredAt.getTime()).toBe(stored.occurredAt.getTime());
});

test('lists only the period, newest first, with its first and last instants included', async () => {
  const repository = repo(SqliteMovementRepository);
  await repository.add(movement('last-october', 1, 'expense', moment({ year: 2026, month: 10, day: 31, hours: 23, minutes: 59 })));
  await repository.add(movement('first', 1, 'expense', moment({ year: 2026, month: 11, day: 1 })));
  await repository.add(movement('middle', 1, 'expense', on(15)));
  await repository.add(movement('first-december', 1, 'expense', moment({ year: 2026, month: 12, day: 1 })));

  const ids = unwrap(await repository.inPeriod(november, MovementFilter.none)).map((m) => m.id);
  expect(ids).toEqual(['middle', 'first']);
});

test('narrows a period by kind and by group', async () => {
  const repository = repo(SqliteMovementRepository);
  await repository.add(movement('home-in', 100, 'income', on(2), 'Mi Casa'));
  await repository.add(movement('home-out', 40, 'expense', on(3), 'Mi Casa'));
  await repository.add(movement('rent-in', 700, 'income', on(4), 'Apto'));

  const ids = async (filter: MovementFilter) =>
    unwrap(await repository.inPeriod(november, filter)).map((m) => m.id);
  expect(await ids(MovementFilter.none.withKind('income'))).toEqual(['rent-in', 'home-in']);
  expect(await ids(MovementFilter.none.withGroup('Mi Casa'))).toEqual(['home-out', 'home-in']);
  expect(await ids(MovementFilter.none.withKind('income').withGroup('Apto'))).toEqual(['rent-in']);
});

test('summarises a period and its filter', async () => {
  const repository = repo(SqliteMovementRepository);
  await repository.add(movement('old', 10_000, 'income', on(15, 10)));
  await repository.add(movement('income', 3_000, 'income', on(2), 'Mi Casa'));
  await repository.add(movement('expense', 1_000, 'expense', on(3), 'Apto'));

  const all = unwrap(await repository.summary(november, MovementFilter.none));
  expect([all.income.pesos, all.expense.pesos, all.net.pesos]).toEqual([3_000, 1_000, 2_000]);

  const incomes = unwrap(await repository.summary(november, MovementFilter.none.withKind('income')));
  expect([incomes.income.pesos, incomes.expense.pesos]).toEqual([3_000, 0]);

  const apto = unwrap(await repository.summary(november, MovementFilter.none.withGroup('Apto')));
  expect([apto.income.pesos, apto.expense.pesos]).toEqual([0, 1_000]);
});

test('an empty ledger has a zero summary and no first period', async () => {
  const repository = repo(SqliteMovementRepository);
  const summary = unwrap(await repository.summary(november, MovementFilter.none));
  expect(summary.net.pesos).toBe(0);
  expect(unwrap(await repository.firstPeriod())).toBeUndefined();
});

test('the first period is the month of the oldest movement', async () => {
  const repository = repo(SqliteMovementRepository);
  await repository.add(movement('newer', 1, 'expense', on(2)));
  await repository.add(movement('older', 1, 'expense', on(20, 8)));

  expect(unwrap(await repository.firstPeriod())?.label).toBe('Agosto 2026');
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

  expect(unwrap(await ledger.movementsIn(Period.of(now()), MovementFilter.none))).toEqual([]);
  expect((await profile.currentProfile()).isOk).toBe(false);
});
