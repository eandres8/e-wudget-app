import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { LoanSummary } from '@src/app/shared/organisms/loan-summary/loan-summary.ts';

test('shows the totals of three loans', async () => {
  await render(LoanSummary, {
    inputs: {
      pending: '$24.650.000',
      installment: '$1.120.000',
      activeLabel: '3 activos',
      entitiesLabel: '3 bancos',
    },
  });

  expect(screen.getByText('Saldo total pendiente')).toBeTruthy();
  expect(screen.getByText('$24.650.000')).toBeTruthy();
  expect(screen.getByText('$1.120.000')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
  expect(screen.getByText('3 bancos')).toBeTruthy();
});

test('shows the singular wording of a single loan', async () => {
  await render(LoanSummary, {
    inputs: {
      pending: '$2.600.000',
      installment: '$160.000',
      activeLabel: '1 activo',
      entitiesLabel: '1 banco',
    },
  });

  expect(screen.getByText('1 activo')).toBeTruthy();
  expect(screen.getByText('1 banco')).toBeTruthy();
});
