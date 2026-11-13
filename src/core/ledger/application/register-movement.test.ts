import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';
import { categoriesOf } from '../domain/movement-category.ts';
import { MovementRepository } from '../domain/movement.repository.ts';
import { Place } from '../domain/place.ts';
import { MockMovementRepository } from '../infrastructure/mock-movement.repository.ts';
import { RegisterMovement } from './register-movement.ts';

const place = new Place('home', 'Mi Casa', 'Residencia', 'home');
const [salary] = categoriesOf('income');
const [housing] = categoriesOf('expense');

let register: RegisterMovement;
let repository: MovementRepository;

beforeEach(() => {
  repository = new MockMovementRepository();
  const injector = Injector.create({
    providers: [{ provide: MovementRepository, useValue: repository }],
  });
  register = runInInjectionContext(injector, () => new RegisterMovement());
});

test('registers an expense as the newest movement and updates the balance', async () => {
  await register.execute({
    kind: 'expense',
    concept: ' Arriendo octubre ',
    amount: '1.200.000',
    category: housing,
    place,
  });

  const [latest] = await repository.recent(1);
  expect(latest.concept).toBe('Arriendo octubre');
  expect(latest.signedAmount.format({ signed: true })).toBe('-$1,200,000');
  expect(latest.place).toBe('Mi Casa');

  const balance = await repository.balance();
  expect(balance.total.format()).toBe('$3,650,200');
  expect(balance.monthlyExpense.format()).toBe('$2,549,800');
  expect(balance.monthlyIncome.format()).toBe('$6,200,000');
});

test('registers an income', async () => {
  await register.execute({
    kind: 'income',
    concept: 'Nómina',
    amount: '500000',
    category: salary,
    place,
  });

  const balance = await repository.balance();
  expect(balance.total.format()).toBe('$5,350,200');
  expect(balance.monthlyIncome.format()).toBe('$6,700,000');
});

test('rejects a registration with missing data', async () => {
  const valid = { kind: 'expense', concept: 'Luz', amount: '1000', category: housing, place } as const;

  await expect(register.execute({ ...valid, amount: '' })).rejects.toThrow('monto');
  await expect(register.execute({ ...valid, category: undefined })).rejects.toThrow('categoría');
  await expect(register.execute({ ...valid, place: undefined })).rejects.toThrow('lugar');
  await expect(register.execute({ ...valid, concept: '  ' })).rejects.toThrow('concept');
  await expect(register.execute({ ...valid, category: salary })).rejects.toThrow('category');
  await expect(register.execute({ ...valid, amount: '0' })).rejects.toThrow();
});
