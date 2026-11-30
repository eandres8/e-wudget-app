import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { PendingInstallment } from '@src/app/shared/molecules/pending-installment/pending-installment.ts';

const inputs = { title: 'Cuota #13', due: '05 Dic 2026', amount: '$620.000' };

test('shows the installment, its due date and its amount', async () => {
  await render(PendingInstallment, { inputs });

  expect(screen.getByText('Cuota #13')).toBeTruthy();
  expect(screen.getByText('Vence: 05 Dic 2026')).toBeTruthy();
  expect(screen.getByText('$620.000')).toBeTruthy();
});

test('emits pay from the "Pagar" button', async () => {
  const pay = vi.fn();
  await render(PendingInstallment, { inputs, on: { pay } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Pagar' }));

  expect(pay).toHaveBeenCalledTimes(1);
});
