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
