import { Injector, runInInjectionContext } from '@angular/core';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { Group } from '@src/app/core/entities/group.ts';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MockGroupRepository } from '@src/app/core/repositories/group/mock-group.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';

const group = new Group('home', 'Mi Casa', 'Residencia', 'home');
const [salary] = categoriesOf('income');
const [housing] = categoriesOf('expense');

let ledger: LedgerService;
let repository: MovementRepository;

const november = Period.from(2026, 11);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
  repository = new MockMovementRepository();
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useValue: repository },
      { provide: GroupRepository, useClass: MockGroupRepository },
    ],
  });
  ledger = runInInjectionContext(injector, () => new LedgerService());
});

afterEach(() => vi.useRealTimers());

test('registers an expense as the newest movement and updates the summary', async () => {
  const result = await ledger.registerMovement({
    kind: 'expense',
    concept: ' Arriendo octubre ',
    amount: '1.200.000',
    category: housing,
    group,
  });
  expect(result.isOk).toBe(true);

  const movements = await ledger.movementsIn(november, MovementFilter.none);
  if (!movements.isOk) throw movements.error;
  const [latest] = movements.data;
  expect(latest.concept).toBe('Arriendo octubre');
  expect(latest.signedAmount.format({ signed: true })).toBe('-$1.200.000');
  expect(latest.group).toBe('Mi Casa');

  const summary = await ledger.summaryOf(november, MovementFilter.none);
  if (!summary.isOk) throw summary.error;
  expect(summary.data.expense.format()).toBe('$2.282.400');
  expect(summary.data.income.format()).toBe('$4.550.000');
});

test('registers an income', async () => {
  await ledger.registerMovement({
    kind: 'income',
    concept: 'Nómina',
    amount: '500000',
    category: salary,
    group,
  });

  const summary = await ledger.summaryOf(november, MovementFilter.none);
  if (!summary.isOk) throw summary.error;
  expect(summary.data.income.format()).toBe('$5.050.000');
  expect(summary.data.net.format()).toBe('$3.967.600');
});

test('lists a period, and narrows it by filter', async () => {
  const all = await ledger.movementsIn(november, MovementFilter.none);
  if (!all.isOk) throw all.error;
  expect(all.data.map((movement) => movement.id)).toEqual(['mv-5', 'mv-4', 'mv-3', 'mv-2', 'mv-1']);

  const incomes = await ledger.movementsIn(november, MovementFilter.none.withKind('income'));
  if (!incomes.isOk) throw incomes.error;
  expect(incomes.data.map((movement) => movement.id)).toEqual(['mv-5', 'mv-2']);

  const summary = await ledger.summaryOf(november, MovementFilter.none.withKind('income'));
  if (!summary.isOk) throw summary.error;
  expect(summary.data.expense.pesos).toBe(0);
});

test('summarises another month on its own', async () => {
  const summary = await ledger.summaryOf(november.previous(), MovementFilter.none);
  if (!summary.isOk) throw summary.error;
  expect(summary.data.income.format()).toBe('$2.800.000');
  expect(summary.data.expense.format()).toBe('$320.000');
});

test('knows the period of the first movement', async () => {
  const first = await ledger.firstPeriod();
  if (!first.isOk) throw first.error;
  expect(first.data?.label).toBe('Octubre 2026');
});

test('fails, without throwing, a registration with missing data', async () => {
  const valid = { kind: 'expense', concept: 'Luz', amount: '1000', category: housing, group } as const;
  const messageOf = async (command: Parameters<LedgerService['registerMovement']>[0]) => {
    const result = await ledger.registerMovement(command);
    return result.isOk ? undefined : result.error.message;
  };

  expect(await messageOf({ ...valid, amount: '' })).toContain('monto');
  expect(await messageOf({ ...valid, category: undefined })).toContain('categoría');
  expect(await messageOf({ ...valid, group: undefined })).toContain('grupo');
  expect(await messageOf({ ...valid, concept: '  ' })).toContain('concept');
  expect(await messageOf({ ...valid, category: salary })).toContain('category');
  expect(await messageOf({ ...valid, amount: '0' })).toBeDefined();
});

test('lists the groups', async () => {
  const groups = await ledger.groups();
  if (!groups.isOk) throw groups.error;
  expect(groups.data.map((p) => p.name)).toEqual(['Mi Casa', 'Familia', 'Arriendo']);
});
