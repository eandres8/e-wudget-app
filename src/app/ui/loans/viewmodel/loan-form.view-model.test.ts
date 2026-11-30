import { beforeEach, expect, test } from 'vitest';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { findMockLoan } from '@src/app/ui/loans/viewmodel/loans.mock.ts';

let form: LoanFormViewModel;

const fill = (bank: string, pending: string, installment: string, label = '') => {
  form.bank.set(bank);
  form.pending.set(pending);
  form.installment.set(installment);
  form.label.set(label);
};

beforeEach(() => {
  form = new LoanFormViewModel();
  form.open();
});

test('opens with every field empty and no error', () => {
  expect(form.visible()).toBe(true);
  expect([form.bank(), form.label(), form.pending(), form.installment(), form.error()]).toEqual(['', '', '', '', '']);
});

test('names what is missing and stays open', () => {
  fill('', '', '');

  expect(form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: banco, valor pendiente, cuota mensual');
  expect(form.visible()).toBe(true);
});

test('asks only for the field that is missing', () => {
  fill('Davivienda', '7850000', '');

  expect(form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: cuota mensual');
});

test('treats a blank bank and a zero amount as missing', () => {
  fill('   ', '0', '000');

  expect(form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: banco, valor pendiente, cuota mensual');
});

test('does not ask for the label', () => {
  fill('Davivienda', '7850000', '340000', '');

  expect(form.submit()).toBe(true);

  expect(form.error()).toBe('');
});

test('closes and clears the fields after a valid submit', () => {
  fill('Davivienda', '7850000', '340000', 'Crédito vehículo');

  expect(form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  expect([form.bank(), form.label(), form.pending(), form.installment()]).toEqual(['', '', '', '']);
});

test('closing leaves nothing to keep and the next opening starts clean', () => {
  fill('Davivienda', '7850000', '340000');
  form.submit();
  form.close();
  form.open();

  expect(form.visible()).toBe(true);
  expect(form.bank()).toBe('');
  expect(form.error()).toBe('');
});

test('clears a stale error when it is opened again', () => {
  form.submit();
  expect(form.error()).not.toBe('');

  form.close();
  form.open();

  expect(form.error()).toBe('');
});

test('opens in register mode with its own wording', () => {
  expect([form.eyebrow(), form.title(), form.submitLabel()]).toEqual([
    'Crédito a mi nombre',
    'Nuevo Préstamo',
    'Guardar Préstamo',
  ]);
});

const bancolombia = findMockLoan('bancolombia')!;

test('edit preloads the four fields and words the sheet for editing', () => {
  form.edit(bancolombia);

  expect(form.visible()).toBe(true);
  expect([form.bank(), form.label(), form.pending(), form.installment()]).toEqual([
    'Bancolombia',
    'Crédito de libre inversión',
    '14200000',
    '620000',
  ]);
  expect([form.eyebrow(), form.title(), form.submitLabel()]).toEqual([
    'Actualizar información',
    'Editar Préstamo',
    'Guardar Cambios',
  ]);
});

test('edit shares the validation: an emptied bank keeps the sheet open', () => {
  form.edit(bancolombia);
  form.bank.set('');

  expect(form.submit()).toBe(false);

  expect(form.error()).toBe('Falta completar: banco');
  expect(form.visible()).toBe(true);
});

test('a valid edit closes the sheet', () => {
  form.edit(bancolombia);
  form.installment.set('700000');

  expect(form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
});

test('closing an edit and opening to register starts empty again', () => {
  form.edit(bancolombia);
  form.close();
  expect(form.visible()).toBe(false);

  form.open();

  expect([form.bank(), form.pending(), form.title(), form.submitLabel()]).toEqual([
    '',
    '',
    'Nuevo Préstamo',
    'Guardar Préstamo',
  ]);
});
