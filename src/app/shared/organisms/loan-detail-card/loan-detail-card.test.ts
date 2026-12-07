import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { LoanDetailCard } from '@src/app/shared/organisms/loan-detail-card/loan-detail-card.ts';

const inputs = {
  bank: 'Bancolombia',
  label: 'Crédito de libre inversión',
  pending: '$14.200.000',
  installment: '$620.000',
  status: 'current' as const,
};

test('shows the bank, the label, the state and both figures', async () => {
  await render(LoanDetailCard, { inputs });

  expect(screen.getByText('Bancolombia')).toBeTruthy();
  expect(screen.getByText('Crédito de libre inversión')).toBeTruthy();
  expect(screen.getByText('Al día')).toBeTruthy();
  expect(screen.getByText('$14.200.000')).toBeTruthy();
  expect(screen.getByText('$620.000')).toBeTruthy();
});

test('draws no label line without a label', async () => {
  await render(LoanDetailCard, { inputs: { ...inputs, label: '' } });

  expect(screen.getByText('Bancolombia')).toBeTruthy();
  expect(screen.queryByText('Crédito de libre inversión')).toBeNull();
});

test('emits edit and remove from their actions', async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(LoanDetailCard, { inputs, on: { edit, remove } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Editar' }));
  await user.press(screen.getByRole('button', { name: 'Eliminar' }));

  expect(edit).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledTimes(1);
});

test('emits closeLoan from "Cerrar préstamo"', async () => {
  const closeLoan = vi.fn();
  await render(LoanDetailCard, { inputs, on: { closeLoan } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Cerrar préstamo' }));

  expect(closeLoan).toHaveBeenCalledTimes(1);
});

test('read only, it offers nothing but "Eliminar"', async () => {
  await render(LoanDetailCard, { inputs: { ...inputs, status: 'closed' as const, readOnly: true } });

  expect(screen.getByText('Cerrado')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Cerrar préstamo' })).toBeNull();
});
