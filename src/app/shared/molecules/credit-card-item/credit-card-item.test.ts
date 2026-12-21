import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { CreditCardItem } from '@src/app/shared/molecules/credit-card-item/credit-card-item.ts';

const inputs = {
  name: 'Bancolombia Black',
  network: 'visa',
  last4: '4821',
  cutoffDay: 15,
  dueDay: 2,
  used: '$2.450.000',
  available: '$5.550.000',
} as const;

test('shows the name, the network with its last digits, the days and both figures', async () => {
  await render(CreditCardItem, { inputs });

  expect(screen.getByText('Bancolombia Black')).toBeTruthy();
  expect(screen.getByText('Visa •••• 4821')).toBeTruthy();
  expect(screen.getByText('Corte 15 · Pago 02')).toBeTruthy();
  expect(screen.getByText('Saldo utilizado')).toBeTruthy();
  expect(screen.getByText('$2.450.000')).toBeTruthy();
  expect(screen.getByText('Cupo disponible')).toBeTruthy();
  expect(screen.getByText('$5.550.000')).toBeTruthy();
});

test('keeps the leading zeros of the last digits and writes the days with two digits', async () => {
  await render(CreditCardItem, { inputs: { ...inputs, last4: '0042', cutoffDay: 5, dueDay: 1 } });

  expect(screen.getByText('Visa •••• 0042')).toBeTruthy();
  expect(screen.getByText('Corte 05 · Pago 01')).toBeTruthy();
});

test('abbreviates American Express to Amex', async () => {
  await render(CreditCardItem, { inputs: { ...inputs, network: 'amex' } });

  expect(screen.getByText('Amex •••• 4821')).toBeTruthy();
});

test('is not a button and shows no chevron', async () => {
  await render(CreditCardItem, { inputs });

  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.queryByText('chevron_right')).toBeNull();
});
