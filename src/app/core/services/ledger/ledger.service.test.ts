import { Injector, runInInjectionContext } from '@angular/core';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MockTagRepository } from '@src/app/core/repositories/tag/mock-tag.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

const tag = (id: string) => new Tag(id, id, '', 'home');
const tags = ['a', 'b', 'c', 'd'].map(tag);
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
      { provide: TagRepository, useClass: MockTagRepository },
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
    tags: [tags[0]],
  });
  expect(result.isOk).toBe(true);

  const movements = await ledger.movementsIn(november, MovementFilter.none);
  if (!movements.isOk) throw movements.error;
  const [latest] = movements.data;
  expect(latest.concept).toBe('Arriendo octubre');
  expect(latest.signedAmount.format({ signed: true })).toBe('-$1.200.000');
  expect(latest.tags.map((t) => t.id)).toEqual(['a']);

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
    tags: [],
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
  const valid = { kind: 'expense', concept: 'Luz', amount: '1000', category: housing, tags: [] } as const;
  const messageOf = async (command: Parameters<LedgerService['registerMovement']>[0]) => {
    const result = await ledger.registerMovement(command);
    return result.isOk ? undefined : result.error.message;
  };

  expect(await messageOf({ ...valid, amount: '' })).toContain('monto');
  expect(await messageOf({ ...valid, category: undefined })).toContain('categoría');
  expect(await messageOf({ ...valid, tags: tags.slice(0, 4) })).toContain('3 etiquetas');
  expect(await messageOf({ ...valid, concept: '  ' })).toContain('concept');
  expect(await messageOf({ ...valid, category: salary })).toContain('category');
  expect(await messageOf({ ...valid, amount: '0' })).toBeDefined();
});

test('registers a movement with no tags, three tags and refuses four', async () => {
  const register = (chosen: readonly Tag[]) =>
    ledger.registerMovement({ kind: 'expense', concept: 'Luz', amount: '1000', category: housing, tags: chosen });

  expect((await register([])).isOk).toBe(true);
  const three = await register(tags.slice(0, 3));
  expect(three.isOk && three.data.tags.map((t) => t.id)).toEqual(['a', 'b', 'c']);
  expect((await register(tags)).isOk).toBe(false);
});

test('lists every tag, the system\'s among them, and offers them all to filter by', async () => {
  const all = await ledger.tags();
  const filterable = await ledger.filterableTags();
  if (!all.isOk || !filterable.isOk) throw new Error('tags unavailable');
  expect(all.data.map((t) => t.name)).toEqual([
    'Mi Casa',
    'Familia',
    'Arriendo',
    'Préstamos',
    'Tarjeta de Crédito',
    'Cuota',
  ]);
  expect(filterable.data).toEqual(all.data);
});

const water = new MonthlyService('agua', 'Agua', 'water_drop');

test('registers an expense that pays a service, and one that pays none', async () => {
  const expense = { kind: 'expense', concept: 'Recibo', amount: '1000', category: housing, tags: [] } as const;

  const linked = await ledger.registerMovement({ ...expense, service: water });
  expect(linked.isOk && [linked.data.serviceId, linked.data.detail]).toEqual(['agua', 'Agua']);

  const loose = await ledger.registerMovement(expense);
  expect(loose.isOk && [loose.data.serviceId, loose.data.detail]).toEqual([undefined, housing.label]);

  const payments = await repository.servicePayments();
  expect(payments.isOk && payments.data.get('agua')).toHaveLength(1);
});

test('fails, without throwing or saving, an income that pays a service', async () => {
  const result = await ledger.registerMovement({
    kind: 'income',
    concept: 'Nómina',
    amount: '1000',
    category: salary,
    tags: [],
    service: water,
  });

  expect(result.isOk ? undefined : result.error.message).toContain('ingreso');
  const payments = await repository.servicePayments();
  expect(payments.isOk && payments.data.size).toBe(0);
});

test('the revision goes up only when a movement is stored', async () => {
  const command = { kind: 'expense' as const, concept: 'Recibo', amount: '1000', category: housing, tags: [] };

  await ledger.registerMovement(command);
  expect(ledger.revision()).toBe(1);

  await ledger.registerMovement({ ...command, amount: '' });
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  await ledger.registerMovement(command);
  expect(ledger.revision()).toBe(1);
});
