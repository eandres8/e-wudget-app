import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

let form: LoanFormViewModel;
let repository: LoanRepository;

const fill = (bank: string, pending: string, installment: string, dueDay = '10', label = '') => {
  form.bank.set(bank);
  form.principal.set(bank && '6000000');
  form.term.set(bank && '36');
  form.pending.set(pending);
  form.installment.set(installment);
  form.dueDay.set(dueDay);
  form.label.set(label);
};

const fields = () => [
  form.bank(),
  form.label(),
  form.principal(),
  form.term(),
  form.pending(),
  form.installment(),
  form.dueDay(),
  form.nextInstallment(),
];

const EMPTY = ['', '', '', '', '', '', '', ''];

const stored = async () => {
  const all = await repository.all();
  return all.isOk ? all.data : [];
};

const bancolombia = async () => (await stored()).find((loan) => loan.id === 'bancolombia')!;

beforeEach(() => {
  const injector = Injector.create({ providers: [provideCoreMocks(), LoanFormViewModel] as never });
  form = injector.get(LoanFormViewModel);
  repository = injector.get(LoanRepository);
  form.open();
});

test('opens with every field empty, no error and its own wording', () => {
  expect(form.visible()).toBe(true);
  expect(fields()).toEqual(EMPTY);
  expect(form.error()).toBe('');
  expect([form.eyebrow(), form.title(), form.submitLabel()]).toEqual([
    'Crédito a mi nombre',
    'Nuevo Préstamo',
    'Guardar Préstamo',
  ]);
});

test('names what is missing and stays open', async () => {
  fill('', '', '', '');

  expect(await form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: banco, valor desembolsado, plazo, valor pendiente, cuota mensual, día de pago');
  expect(form.visible()).toBe(true);
});

test('a valid submit stores the loan, closes and clears the fields', async () => {
  fill('BBVA', '5000000', '250000', '10');

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  expect(fields()).toEqual(EMPTY);
  const added = (await stored()).at(-1)!;
  expect([added.bank, added.label, added.pending.pesos, added.dueDay, added.nextInstallment]).toEqual([
    'BBVA', '', 5_000_000, 10, 1,
  ]);
});

test('a failed save keeps the sheet open with what was typed', async () => {
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  fill('BBVA', '5000000', '250000', '10', 'Vehículo');

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('No se pudo guardar el préstamo. Intenta de nuevo.');
  expect(fields()).toEqual(['BBVA', 'Vehículo', '6000000', '36', '5000000', '250000', '10', '']);
});

test('submitting twice at once stores one loan, and cannot be closed meanwhile', async () => {
  fill('BBVA', '5000000', '250000');

  const first = form.submit();
  const second = form.submit();
  form.close();
  expect(form.visible()).toBe(true);

  expect(await Promise.all([first, second])).toEqual([true, false]);
  expect(await stored()).toHaveLength(4);
});

test('clears a stale error when it is opened again', async () => {
  await form.submit();
  expect(form.error()).not.toBe('');

  form.close();
  form.open();

  expect(form.error()).toBe('');
});

test('edit preloads every field and words the sheet for editing', async () => {
  const loan = await bancolombia();

  form.edit(loan);

  expect(fields()).toEqual([
    'Bancolombia',
    'Crédito de libre inversión',
    '20000000',
    '40',
    '14200000',
    '620000',
    '5',
    '13',
  ]);
  expect([form.eyebrow(), form.title(), form.submitLabel()]).toEqual([
    'Actualizar información',
    'Editar Préstamo',
    'Guardar Cambios',
  ]);
});

test('a valid edit changes that loan and adds none', async () => {
  form.edit(await bancolombia());
  form.installment.set('700000');

  expect(await form.submit()).toBe(true);

  expect((await bancolombia()).installment.pesos).toBe(700_000);
  expect(await stored()).toHaveLength(3);
});

test('edit shares the validation: an emptied bank keeps the sheet open', async () => {
  form.edit(await bancolombia());
  form.bank.set('');

  expect(await form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: banco');
  expect(form.visible()).toBe(true);
});

test('closing an edit and opening to register adds a new loan', async () => {
  form.edit(await bancolombia());
  form.close();
  form.open();
  expect(fields()).toEqual(EMPTY);

  fill('BBVA', '1', '250000');
  await form.submit();

  expect(await stored()).toHaveLength(4);
});

test('edit leaves disbursed value and term empty for a loan without them', async () => {
  const loan = (await stored()).find((item) => item.id === 'bogota')!;

  form.edit(loan);

  expect([form.principal(), form.term()]).toEqual(['', '']);
});
