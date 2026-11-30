import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { PaymentItem } from '@src/app/shared/molecules/payment-item/payment-item.ts';

test('shows the installment, the day it was paid, the amount and the word "Pagada"', async () => {
  await render(PaymentItem, {
    inputs: { title: 'Cuota #12', date: '05 Nov 2026', amount: '$620.000' },
  });

  expect(screen.getByText('Cuota #12')).toBeTruthy();
  expect(screen.getByText('Pagada el 05 Nov 2026')).toBeTruthy();
  expect(screen.getByText('$620.000')).toBeTruthy();
  expect(screen.getByText('Pagada')).toBeTruthy();
});
