import { Injector, runInInjectionContext } from '@angular/core';
import { openDatabasesWith } from '@ng-native/expo/database';
import { memoryDatabase } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { INSTALLMENT_TAG, LOAN_TAG } from '@src/app/core/constants/system-tags.ts';
import { Loan } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { SqliteLoanRepository } from '@src/app/core/repositories/loan/sqlite-loan.repository.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';
import { fromIsoDate, toIsoDate } from '@src/app/core/utils/calendar.ts';
import { appDatabase } from '@src/app/database/app.database.ts';

let restore: () => void;
let storage: StorageService;
let repository: SqliteLoanRepository;

beforeEach(() => {
  restore = openDatabasesWith(() => memoryDatabase());
  const injector = Injector.create({ providers: [StorageService] });
  storage = injector.get(StorageService);
  repository = runInInjectionContext(injector, () => new SqliteLoanRepository());
});
afterEach(async () => {
  await appDatabase.close();
  restore();
});

const loan = new Loan({
  id: 'l1',
  bank: 'Bancolombia',
  label: 'Libre inversión',
  pending: Money.of(14_200_000),
  installment: Money.of(620_000),
  dueDay: 31,
  nextInstallment: 13,
  nextDueOn: fromIsoDate('2027-01-31'),
  createdAt: new Date(1000),
});

const movement = (id: string) =>
  new Movement({
    id,
    concept: 'Cuota #13',
    amount: Money.of(620_000),
    kind: 'expense',
    tags: [LOAN_TAG, INSTALLMENT_TAG],
    detail: 'Bancolombia',
    icon: 'account_balance',
    occurredAt: new Date(2000),
  });

const paid = () => {
  const result = loan.pay(Money.of(13_700_000));
  if (!result.isOk) throw result.error;
  return result.data.loan;
};

const stored = async () => {
  const result = await repository.byId('l1');
  return result.isOk ? result.data : undefined;
};

const movementCount = async () => {
  const row = await storage.first<{ total: number }>('SELECT COUNT(*) AS total FROM movement');
  return row.isOk ? row.data?.total : undefined;
};

const linkedMovements = async () => {
  const rows = await storage.all<{ movement_id: string }>(
    'SELECT DISTINCT movement_id FROM movement_tag_link ORDER BY movement_id',
  );
  return rows.isOk ? rows.data.map((row) => row.movement_id) : undefined;
};

test('adds a loan and reads it back', async () => {
  expect((await repository.add(loan)).isOk).toBe(true);

  const read = await stored();
  expect(read?.bank).toBe('Bancolombia');
  expect(read?.pending.pesos).toBe(14_200_000);
  expect([read?.dueDay, read?.nextInstallment, read?.isClosed]).toEqual([31, 13, false]);
  expect(read && toIsoDate(read.nextDueOn)).toBe('2027-01-31');
  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => item.id)).toEqual(['l1']);
});

test('answers with nothing for an unknown id', async () => {
  expect(await repository.byId('nope')).toEqual({ isOk: true, data: undefined });
});

test('records a payment with its movement', async () => {
  await repository.add(loan);

  expect((await repository.recordPayment(paid(), movement('m1'), 13)).isOk).toBe(true);

  expect((await stored())?.nextInstallment).toBe(14);
  const payments = await repository.paymentsOf('l1');
  expect(payments.isOk && payments.data.map((p) => [p.installmentNumber, p.amount.pesos])).toEqual([
    [13, 620_000],
  ]);
});

test('a payment is stored with its two tags, in order', async () => {
  await repository.add(loan);
  await repository.recordPayment(paid(), movement('m1'), 13);

  const rows = await storage.all<{ tag_id: string; position: number }>(
    "SELECT tag_id, position FROM movement_tag_link WHERE movement_id = 'm1' ORDER BY position",
  );
  expect(rows.isOk && rows.data).toEqual([
    { tag_id: 'system-loan', position: 0 },
    { tag_id: 'system-installment', position: 1 },
  ]);
});

test('a payment whose tags cannot be saved leaves no movement and no orphan links', async () => {
  await repository.add(loan);
  await storage.run(
    "CREATE TRIGGER refuse_second_link BEFORE INSERT ON movement_tag_link WHEN NEW.position = 1 BEGIN SELECT RAISE(ABORT, 'no'); END",
  );

  expect((await repository.recordPayment(paid(), movement('m1'), 13)).isOk).toBe(false);

  expect((await stored())?.nextInstallment).toBe(13);
  expect(await movementCount()).toBe(0);
  expect(await linkedMovements()).toEqual([]);
});

test('a payment that cannot be saved changes nothing', async () => {
  await repository.add(loan);
  await storage.run(
    `INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at, loan_id, installment_number)
     VALUES ('before', 'Cuota #13', 1, 'expense', '', 'x', 1, 'l1', 13)`,
  );

  expect((await repository.recordPayment(paid(), movement('m1'), 13)).isOk).toBe(false);

  expect((await stored())?.nextInstallment).toBe(13);
  expect((await stored())?.pending.pesos).toBe(14_200_000);
  expect(await movementCount()).toBe(1);
});

test('removes the loan and its payments, and no other movement', async () => {
  await repository.add(loan);
  await repository.recordPayment(paid(), movement('m1'), 13);
  await storage.run(
    `INSERT INTO movement (id, concept, amount, kind, detail, icon, occurred_at)
     VALUES ('other', 'Luz', 1, 'expense', '', 'bolt', 1)`,
  );
  await storage.run(`INSERT INTO movement_tag_link VALUES ('other', 'system-card', 0)`);

  expect((await repository.remove('l1')).isOk).toBe(true);

  expect(await stored()).toBeUndefined();
  expect(await movementCount()).toBe(1);
  expect(await linkedMovements()).toEqual(['other']);
});

test('a removal that cannot complete keeps the loan and its payments', async () => {
  await repository.add(loan);
  await repository.recordPayment(paid(), movement('m1'), 13);
  await storage.run("CREATE TRIGGER keep_loan BEFORE DELETE ON loan BEGIN SELECT RAISE(ABORT, 'no'); END");

  expect((await repository.remove('l1')).isOk).toBe(false);

  expect(await stored()).toBeDefined();
  expect(await movementCount()).toBe(1);
});

const originOf = async () => {
  const origin = (await stored())?.origin;
  return origin && [origin.principal.pesos, origin.term];
};

const withOrigin = () => {
  const result = loan.edit({
    bank: loan.bank,
    label: loan.label,
    pending: loan.pending,
    installment: loan.installment,
    dueDay: loan.dueDay,
    nextInstallment: loan.nextInstallment,
    origin: { principal: Money.of(20_000_000), term: 40 },
  });
  if (!result.isOk) throw result.error;
  return result.data;
};

test('keeps the disbursed value and the term when adding', async () => {
  await repository.add(withOrigin());

  expect(await originOf()).toEqual([20_000_000, 40]);
});

test('a loan without origin is read back without one, and takes it on update', async () => {
  await repository.add(loan);
  expect((await stored())?.origin).toBeUndefined();

  expect((await repository.update(withOrigin())).isOk).toBe(true);

  expect(await originOf()).toEqual([20_000_000, 40]);
});
