import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MockLoanRepository } from '@src/app/core/repositories/loan/mock-loan.repository.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { LoanService, type LoanDraft } from '@src/app/core/services/loan/loan.service.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let service: LoanService;
let loans: LoanRepository;
let movements: MovementRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useClass: MockMovementRepository },
      { provide: LoanRepository, useClass: MockLoanRepository },
      LoanService,
    ],
  });
  service = injector.get(LoanService);
  loans = injector.get(LoanRepository);
  movements = injector.get(MovementRepository);
});

const draft = (changes: Partial<LoanDraft> = {}): LoanDraft => ({
  bank: 'BBVA',
  label: '',
  principal: '6.000.000',
  term: '36',
  pending: '5.000.000',
  installment: '250000',
  dueDay: '10',
  nextInstallment: '',
  ...changes,
});

const thisMonthPayments = async () => {
  const result = await movements.inPeriod(Period.of(now()), MovementFilter.none.withTags(['system-loan']));
  // The demo's installment due today has no payment yet; only what was paid now is dated today.
  return result.isOk ? result.data.filter((m) => m.occurredAt.getDate() === now().getDate()) : [];
};

test('paying records a "Cuota #N" expense with the loan and installment tags', async () => {
  const paid = await service.pay('bancolombia', '13.700.000');

  expect(paid.isOk && [paid.data.pending.pesos, paid.data.nextInstallment]).toEqual([13_700_000, 14]);
  expect((await thisMonthPayments()).map((m) => [m.concept, m.amount.pesos, m.kind, m.tags.map((tag) => tag.name), m.detail])).toEqual([
    ['Cuota #13', 620_000, 'expense', ['Préstamos', 'Cuota'], 'Bancolombia'],
  ]);
  expect(service.revision()).toBe(1);
});

test('an empty balance records nothing', async () => {
  const paid = await service.pay('bancolombia', '');

  expect(!paid.isOk && paid.error.message).toBe('Ingresa el saldo después del pago');
  expect(await thisMonthPayments()).toEqual([]);
  expect(service.revision()).toBe(0);
});

test('a failed write answers with a message and leaves the revision', async () => {
  vi.spyOn(loans, 'recordPayment').mockResolvedValue(Result.fail(new Error('disk')));

  const paid = await service.pay('bancolombia', '1000');

  expect(!paid.isOk && paid.error.message).toBe('No se pudo registrar el pago. Intenta de nuevo.');
  expect(service.revision()).toBe(0);
});

test('paying twice at once records the installment once', async () => {
  const results = await Promise.all([service.pay('bancolombia', '1000'), service.pay('bancolombia', '1000')]);

  expect(results.filter((result) => result.isOk)).toHaveLength(1);
  expect(await thisMonthPayments()).toHaveLength(1);
});

test('registers with the first installment when none is given', async () => {
  const saved = await service.register(draft());

  expect(saved.isOk && [saved.data.nextInstallment, saved.data.dueDay, saved.data.pending.pesos]).toEqual([
    1, 10, 5_000_000,
  ]);
  expect(service.revision()).toBe(1);
});

test('names every required field that is missing', async () => {
  const saved = await service.register(
    draft({ bank: ' ', principal: '', term: '', pending: '0', installment: '', dueDay: '' }),
  );

  expect(!saved.isOk && saved.error.message).toBe(
    'Falta completar: banco, valor desembolsado, plazo, valor pendiente, cuota mensual, día de pago',
  );
});

test.each([
  [{ dueDay: '32' }, 'El día de pago debe estar entre 1 y 31'],
  [{ dueDay: '1,5' }, 'El día de pago debe estar entre 1 y 31'],
  [{ nextInstallment: '0' }, 'La próxima cuota debe ser 1 o más'],
  [{ term: '0' }, 'El plazo debe estar entre 1 y 600 cuotas'],
  [{ term: '601' }, 'El plazo debe estar entre 1 y 600 cuotas'],
  [{ term: '12', principal: '20000000' }, 'La cuota y el plazo no cubren el valor desembolsado'],
])('refuses %o', async (changes, message) => {
  const saved = await service.register(draft(changes));

  expect(!saved.isOk && saved.error.message).toBe(message);
});

test('editing admits a zero balance but not a paid installment number', async () => {
  const zero = await service.edit('bancolombia', draft({ pending: '0', nextInstallment: '13' }));
  const repeated = await service.edit('bancolombia', draft({ nextInstallment: '12' }));

  expect(zero.isOk).toBe(true);
  expect(!repeated.isOk && repeated.error.message).toContain('#12');
});

test('closes keeping the payments, and removes with them', async () => {
  expect((await service.close('bogota')).isOk).toBe(true);
  const closed = await service.loan('bogota');
  expect(closed.isOk && [closed.data?.loan.isClosed, closed.data?.payments.length]).toEqual([true, 2]);

  expect((await service.remove('bogota')).isOk).toBe(true);
  expect(await service.loan('bogota')).toEqual(Result.ok(undefined));
  expect(service.revision()).toBe(2);
});

test('keeps the disbursed value and the term of a new loan', async () => {
  const saved = await service.register(draft());

  expect(saved.isOk && [saved.data.origin?.principal.pesos, saved.data.origin?.term]).toEqual([6_000_000, 36]);
});

test.each([
  ['bancolombia', { principal: '' }, 'Falta completar: valor desembolsado'],
  ['bancolombia', { term: '' }, 'Falta completar: plazo'],
  ['bancolombia', { principal: '', term: '' }, 'Falta completar: valor desembolsado, plazo'],
  ['bogota', { term: '' }, 'Falta completar: plazo'],
  ['bogota', { principal: '' }, 'Falta completar: valor desembolsado'],
])('editing %s with %o names what is missing', async (id, changes, message) => {
  const saved = await service.edit(id, draft({ nextInstallment: '20', ...changes }));

  expect(!saved.isOk && saved.error.message).toBe(message);
});

test('a loan without origin can be edited without it', async () => {
  const saved = await service.edit('bogota', draft({ principal: '', term: '', nextInstallment: '8' }));

  expect(saved.isOk && saved.data.origin).toBeUndefined();
});
