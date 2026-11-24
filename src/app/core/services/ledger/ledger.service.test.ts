import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { Group } from '@src/app/core/entities/group.ts';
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

beforeEach(() => {
  repository = new MockMovementRepository();
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useValue: repository },
      { provide: GroupRepository, useClass: MockGroupRepository },
    ],
  });
  ledger = runInInjectionContext(injector, () => new LedgerService());
});

test('registers an expense as the newest movement and updates the balance', async () => {
  const result = await ledger.registerMovement({
    kind: 'expense',
    concept: ' Arriendo octubre ',
    amount: '1.200.000',
    category: housing,
    group,
  });
  expect(result.isOk).toBe(true);

  const recent = await ledger.recentMovements(1);
  if (!recent.isOk) throw recent.error;
  const [latest] = recent.data;
  expect(latest.concept).toBe('Arriendo octubre');
  expect(latest.signedAmount.format({ signed: true })).toBe('-$1.200.000');
  expect(latest.group).toBe('Mi Casa');

  const balance = await ledger.balance();
  if (!balance.isOk) throw balance.error;
  expect(balance.data.total.format()).toBe('$3.650.200');
  expect(balance.data.monthlyExpense.format()).toBe('$2.549.800');
  expect(balance.data.monthlyIncome.format()).toBe('$6.200.000');
});

test('registers an income', async () => {
  await ledger.registerMovement({
    kind: 'income',
    concept: 'Nómina',
    amount: '500000',
    category: salary,
    group,
  });

  const balance = await ledger.balance();
  if (!balance.isOk) throw balance.error;
  expect(balance.data.total.format()).toBe('$5.350.200');
  expect(balance.data.monthlyIncome.format()).toBe('$6.700.000');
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
