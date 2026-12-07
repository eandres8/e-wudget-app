import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { LoanList, LoanRow } from '@src/app/shared/organisms/loan-list/loan-list.ts';

const rows: readonly LoanRow[] = [
  { id: 'a', bank: 'Bancolombia', label: 'Libre inversión', pending: '$14.200.000', installment: '$620.000', status: 'current' },
  { id: 'b', bank: 'Davivienda', label: '', pending: '$7.850.000', installment: '$340.000', status: 'pending' },
  { id: 'c', bank: 'Banco de Bogotá', label: 'Personal', pending: '$2.600.000', installment: '$160.000', status: 'overdue' },
];

test('draws the heading and one card per loan', async () => {
  await render(LoanList, { inputs: { rows } });

  expect(screen.getByText('Préstamos a mi nombre')).toBeTruthy();
  expect(screen.getByText('Bancolombia')).toBeTruthy();
  expect(screen.getByText('Davivienda')).toBeTruthy();
  expect(screen.getByText('Banco de Bogotá')).toBeTruthy();
  expect(screen.getByText('Al día')).toBeTruthy();
  expect(screen.getByText('Pendiente')).toBeTruthy();
  expect(screen.getByText('En mora')).toBeTruthy();
});

test('emits add from the "Nuevo" action', async () => {
  const add = vi.fn();
  await render(LoanList, { inputs: { rows }, on: { add } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Nuevo' }));

  expect(add).toHaveBeenCalledTimes(1);
});

test('emits add from the banner at the foot', async () => {
  const add = vi.fn();
  await render(LoanList, { inputs: { rows }, on: { add } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Registrar nuevo préstamo' }));

  expect(add).toHaveBeenCalledTimes(1);
});

test('announces each card as a button named after its bank', async () => {
  await render(LoanList, { inputs: { rows } });

  for (const bank of ['Bancolombia', 'Davivienda', 'Banco de Bogotá']) {
    expect(screen.getByRole('button', { name: bank })).toBeTruthy();
  }
});

test('emits open with the id of the pressed card', async () => {
  const open = vi.fn();
  await render(LoanList, { inputs: { rows }, on: { open } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Davivienda' }));

  expect(open).toHaveBeenCalledTimes(1);
  expect(open).toHaveBeenCalledWith('b');
});

test('says there are no active loans, keeping both ways to add one', async () => {
  await render(LoanList, { inputs: { rows: [] } });

  expect(screen.getByText('No tienes préstamos activos')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nuevo' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Registrar nuevo préstamo' })).toBeTruthy();
});

test('lists the closed loans in their own section, and opens them', async () => {
  const open = vi.fn();
  const closed: LoanRow = { ...rows[0], id: 'z', bank: 'BBVA', status: 'closed' };
  await render(LoanList, { inputs: { rows: [], closedRows: [closed] }, on: { open } });

  expect(screen.getByText('Cerrados')).toBeTruthy();
  expect(screen.getByText('Cerrado')).toBeTruthy();
  await userEvent.setup().press(screen.getByRole('button', { name: 'BBVA' }));
  expect(open).toHaveBeenCalledWith('z');
});

test('draws no "Cerrados" section without closed loans', async () => {
  await render(LoanList, { inputs: { rows } });

  expect(screen.queryByText('Cerrados')).toBeNull();
  expect(screen.queryByText('No tienes préstamos activos')).toBeNull();
});
