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
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/movement/sqlite-movement.repository.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { SqliteLoanRepository } from '@src/app/core/repositories/loan/sqlite-loan.repository.ts';
import { SqliteServiceRepository } from '@src/app/core/repositories/service/sqlite-service.repository.ts';
import { SqliteTagRepository } from '@src/app/core/repositories/tag/sqlite-tag.repository.ts';
import { Loan } from '@src/app/core/entities/loan.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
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
      { provide: TagRepository, useClass: SqliteTagRepository },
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
  ...tagIds: string[]
) =>
  new Movement({
    id,
    concept: `Concepto ${id}`,
    amount: Money.of(pesos),
    kind,
    tags: tagIds.map((id) => new Tag(id, id, '', 'home')),
    detail: 'Detalle',
    icon: 'bolt',
    occurredAt,
  } satisfies MovementProps);

/** Stores the tags the movements below use, so the links have something to point at. */
const seedTags = async (...ids: string[]) => {
  const db = await appDatabase.ready();
  for (const id of ids) {
    await db.runAsync('INSERT INTO movement_tag (id, name, description, icon) VALUES (?, ?, ?, ?)', id, id, '', 'home');
  }
};

test('the migrations create the tables and seed only the system tags', async () => {
  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT * FROM movement')).toEqual([]);
  expect(await db.getAllAsync('SELECT id FROM movement_tag WHERE is_system = 0')).toEqual([]);
  expect(await db.getAllAsync('SELECT id FROM movement_tag WHERE is_system = 1')).toHaveLength(3);
  expect(await db.getAllAsync('SELECT * FROM movement_tag_link')).toEqual([]);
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

test('narrows a period by kind and by tags', async () => {
  const repository = repo(SqliteMovementRepository);
  await seedTags('casa', 'apto', 'comida');
  await repository.add(movement('home-in', 100, 'income', on(2), 'casa'));
  await repository.add(movement('home-out', 40, 'expense', on(3), 'casa'));
  await repository.add(movement('rent-in', 700, 'income', on(4), 'apto'));
  await repository.add(movement('loose', 5, 'expense', on(5)));

  const ids = async (filter: MovementFilter) =>
    unwrap(await repository.inPeriod(november, filter)).map((m) => m.id);
  expect(await ids(MovementFilter.none.withKind('income'))).toEqual(['rent-in', 'home-in']);
  expect(await ids(MovementFilter.none.withTags(['casa']))).toEqual(['home-out', 'home-in']);
  expect(await ids(MovementFilter.none.withKind('income').withTags(['apto']))).toEqual(['rent-in']);
  expect(await ids(MovementFilter.none.withTags(['casa', 'apto']))).toEqual(['rent-in', 'home-out', 'home-in']);
  expect(await ids(MovementFilter.none)).toContain('loose');
});

test('a movement with two of the chosen tags appears and adds up once', async () => {
  const repository = repo(SqliteMovementRepository);
  await seedTags('casa', 'comida', 'familia');
  await repository.add(movement('both', 1_000, 'expense', on(2), 'casa', 'comida'));
  await repository.add(movement('other', 300, 'expense', on(3), 'familia'));

  const filter = MovementFilter.none.withTags(['casa', 'comida']);
  const found = unwrap(await repository.inPeriod(november, filter));
  expect(found.map((m) => m.id)).toEqual(['both']);
  expect(unwrap(await repository.summary(november, filter)).expense.pesos).toBe(1_000);
});

test('reads each movement with its tags in the order they were marked', async () => {
  const repository = repo(SqliteMovementRepository);
  await seedTags('casa', 'comida', 'familia');
  await repository.add(movement('three', 10, 'expense', on(2), 'familia', 'casa', 'comida'));
  await repository.add(movement('none', 10, 'expense', on(3)));

  const [none, three] = unwrap(await repository.inPeriod(november, MovementFilter.none));
  expect(three.tags.map((tag) => tag.name)).toEqual(['familia', 'casa', 'comida']);
  expect(none.tags).toEqual([]);
});

test('a movement whose tags cannot be saved is not saved either', async () => {
  const repository = repo(SqliteMovementRepository);
  const db = await appDatabase.ready();
  await db.execAsync(
    "CREATE TRIGGER refuse_link BEFORE INSERT ON movement_tag_link BEGIN SELECT RAISE(ABORT, 'no'); END",
  );
  await seedTags('casa');

  expect((await repository.add(movement('m', 10, 'expense', on(2), 'casa'))).isOk).toBe(false);

  expect(await db.getAllAsync('SELECT id FROM movement')).toEqual([]);
});

test('summarises a period and its filter', async () => {
  const repository = repo(SqliteMovementRepository);
  await seedTags('casa', 'apto');
  await repository.add(movement('old', 10_000, 'income', on(15, 10)));
  await repository.add(movement('income', 3_000, 'income', on(2), 'casa'));
  await repository.add(movement('expense', 1_000, 'expense', on(3), 'apto'));

  const all = unwrap(await repository.summary(november, MovementFilter.none));
  expect([all.income.pesos, all.expense.pesos, all.net.pesos]).toEqual([3_000, 1_000, 2_000]);

  const incomes = unwrap(await repository.summary(november, MovementFilter.none.withKind('income')));
  expect([incomes.income.pesos, incomes.expense.pesos]).toEqual([3_000, 0]);

  const apto = unwrap(await repository.summary(november, MovementFilter.none.withTags(['apto'])));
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

test('reads the tags once and serves them from the cache afterwards', async () => {
  const db = await appDatabase.ready();
  await db.runAsync("INSERT INTO movement_tag (id, name, description, icon) VALUES ('home', 'Mi Casa', 'Residencia', 'home')");
  await db.runAsync("INSERT INTO movement_tag (id, name, description, icon) VALUES ('family', 'Familia', 'Casa Padres', 'family_restroom')");
  await db.runAsync("INSERT INTO movement_tag (id, name, description, icon) VALUES ('rental', 'Arriendo', 'Apto 302', 'apartment')");

  const repository = repo(SqliteTagRepository);
  const first = unwrap(await repository.all());
  expect(first.map((tag) => tag.name)).toEqual([
    'Arriendo',
    'Familia',
    'Mi Casa',
    'Cuota',
    'Préstamos',
    'Tarjeta de Crédito',
  ]);

  await db.runAsync("INSERT INTO movement_tag (id, name, description, icon) VALUES ('new', 'Nuevo', 'Otro', 'home')");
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

const payment = (id: string, pesos: number, occurredAt: Date, serviceId?: string) =>
  new Movement({
    id,
    concept: 'Recibo de luz',
    amount: Money.of(pesos),
    kind: 'expense',
    tags: [],
    detail: 'Luz / Energía',
    icon: 'bolt',
    occurredAt,
    serviceId,
  });

const seedServices = async (services = repo(SqliteServiceRepository)) => {
  await services.add(new MonthlyService('luz', 'Luz / Energía', 'bolt'));
  await services.add(new MonthlyService('agua', 'Agua', 'water_drop'));
  return services;
};

test('stores the service a movement pays and reads it back', async () => {
  const repository = repo(SqliteMovementRepository);
  await seedServices();
  await repository.add(payment('linked', 100, on(3), 'luz'));
  await repository.add(payment('loose', 100, on(2)));

  const read = unwrap(await repository.inPeriod(november, MovementFilter.none));
  expect(read.map((m) => m.serviceId)).toEqual(['luz', undefined]);
});

test('the payment of a loan is stored with its installment and no service', async () => {
  const loans = repo(SqliteLoanRepository);
  const loan = new Loan({
    id: 'l1',
    bank: 'Banco',
    label: '',
    pending: Money.of(1_000),
    installment: Money.of(100),
    dueDay: 5,
    nextInstallment: 1,
    nextDueOn: on(5),
    createdAt: on(1),
  });
  unwrap(await loans.add(loan));
  const paid = unwrap(loan.pay(Money.of(900)));
  unwrap(await loans.recordPayment(paid.loan, payment('p1', 100, on(5)), 1));

  const db = await appDatabase.ready();
  expect(await db.getAllAsync('SELECT id, loan_id, installment_number, service_id FROM movement')).toEqual([
    { id: 'p1', loan_id: 'l1', installment_number: 1, service_id: null },
  ]);
});

test('deleting a service keeps its movements and the totals, and empties its history', async () => {
  const repository = repo(SqliteMovementRepository);
  const services = await seedServices();
  await repository.add(payment('a', 100, on(2), 'luz'));
  await repository.add(payment('b', 200, on(3), 'luz'));

  unwrap(await services.remove('luz'));

  const kept = unwrap(await repository.inPeriod(november, MovementFilter.none));
  expect(kept.map((m) => [m.id, m.amount.pesos, m.detail, m.serviceId])).toEqual([
    ['b', 200, 'Luz / Energía', undefined],
    ['a', 100, 'Luz / Energía', undefined],
  ]);
  expect(unwrap(await repository.summary(november, MovementFilter.none)).expense.pesos).toBe(300);
  expect(unwrap(await repository.servicePayments()).size).toBe(0);
});

test.each([
  ['SQLite', SqliteMovementRepository],
  ['mock', MockMovementRepository],
])('%s groups the payments by service, newest first, without the unlinked ones', async (_, type) => {
  const repository: MovementRepository = repo<MovementRepository>(type);
  await seedServices();
  await repository.add(payment('old', 100, on(2, 10), 'luz'));
  await repository.add(payment('new', 300, on(2), 'luz'));
  await repository.add(payment('middle', 200, on(20, 10), 'luz'));
  await repository.add(payment('water', 50, on(1), 'agua'));
  await repository.add(payment('loose', 999, on(4)));

  const payments = unwrap(await repository.servicePayments());
  expect([...payments.keys()].sort()).toEqual(['agua', 'luz']);
  expect(payments.get('luz')?.map((p) => [p.amount.pesos, p.paidAt.getTime()])).toEqual([
    [300, on(2).getTime()],
    [200, on(20, 10).getTime()],
    [100, on(2, 10).getTime()],
  ]);
  expect(payments.get('agua')?.map((p) => p.amount.pesos)).toEqual([50]);
});
