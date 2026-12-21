import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { CreditCardSummary } from '@src/app/shared/organisms/credit-card-summary/credit-card-summary.ts';

const inputs = {
  used: '$4.290.000',
  countLabel: '3 tarjetas',
  usagePercent: 24,
  available: '$13.710.000',
  limit: '$18.000.000',
};

const barWidth = () => screen.getByTestId('usage-bar').props['width'];

test('shows the total used, the count, what is available and the limit', async () => {
  await render(CreditCardSummary, { inputs });

  expect(screen.getByText('Saldo utilizado total')).toBeTruthy();
  expect(screen.getByText('$4.290.000')).toBeTruthy();
  expect(screen.getByText('3 tarjetas')).toBeTruthy();
  expect(screen.getByText('$13.710.000')).toBeTruthy();
  expect(screen.getByText('$18.000.000')).toBeTruthy();
});

test('fills the bar to the share of the limit in use', async () => {
  await render(CreditCardSummary, { inputs });

  expect(barWidth()).toBe('24%');
});

test('shows the singular wording of a single card', async () => {
  await render(CreditCardSummary, { inputs: { ...inputs, countLabel: '1 tarjeta' } });

  expect(screen.getByText('1 tarjeta')).toBeTruthy();
});

test('fills the bar completely at 100 %', async () => {
  await render(CreditCardSummary, { inputs: { ...inputs, usagePercent: 100, available: '$0' } });

  expect(barWidth()).toBe('100%');
});

test('leaves the bar empty when there is no limit', async () => {
  await render(CreditCardSummary, {
    inputs: { used: '$0', countLabel: '0 tarjetas', usagePercent: 0, available: '$0', limit: '$0' },
  });

  expect(barWidth()).toBe('0%');
  expect(screen.getByText('0 tarjetas')).toBeTruthy();
});
