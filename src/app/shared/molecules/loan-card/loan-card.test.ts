import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { LoanCard } from '@src/app/shared/molecules/loan-card/loan-card.ts';

const base = { bank: 'Davivienda', pending: '$7.850.000', installment: '$340.000' };

test('shows the bank, the label, the figures and the state', async () => {
  await render(LoanCard, {
    inputs: { ...base, label: 'Crédito vehículo', status: 'current' },
  });

  expect(screen.getByText('Davivienda')).toBeTruthy();
  expect(screen.getByText('Crédito vehículo')).toBeTruthy();
  expect(screen.getByText('$7.850.000')).toBeTruthy();
  expect(screen.getByText('$340.000')).toBeTruthy();
  expect(screen.getByText('Al día')).toBeTruthy();
});

test('draws no line under the bank when there is no label', async () => {
  await render(LoanCard, { inputs: { ...base, status: 'current' } });

  expect(screen.getByText('Davivienda')).toBeTruthy();
  expect(screen.queryByText('Préstamo a mi nombre')).toBeNull();
  expect(screen.queryByText('Crédito vehículo')).toBeNull();
});

test.each([
  ['current', 'Al día'],
  ['pending', 'Pendiente'],
  ['overdue', 'En mora'],
  ['closed', 'Cerrado'],
] as const)('words the %s state as "%s"', async (status, word) => {
  await render(LoanCard, { inputs: { ...base, status } });

  expect(screen.getByText(word)).toBeTruthy();
});
