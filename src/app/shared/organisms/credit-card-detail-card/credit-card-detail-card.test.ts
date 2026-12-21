import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CreditCardDetailCard } from '@src/app/shared/organisms/credit-card-detail-card/credit-card-detail-card.ts';

const inputs = {
  name: 'Bancolombia Black',
  network: 'visa' as const,
  last4: '4821',
  cutoffDay: 15,
  dueDay: 2,
  used: '$2.450.000',
  available: '$5.550.000',
};

test('shows the name, the network line and both figures', async () => {
  await render(CreditCardDetailCard, { inputs });

  expect(screen.getByText('Bancolombia Black')).toBeTruthy();
  expect(screen.getByText('Visa •••• 4821 · Corte 15 · Pago 02')).toBeTruthy();
  expect(screen.getByText('Saldo utilizado')).toBeTruthy();
  expect(screen.getByText('$2.450.000')).toBeTruthy();
  expect(screen.getByText('Cupo disponible')).toBeTruthy();
  expect(screen.getByText('$5.550.000')).toBeTruthy();
});

test('abbreviates American Express and keeps the zeros of the digits', async () => {
  await render(CreditCardDetailCard, { inputs: { ...inputs, network: 'amex', last4: '0042' } });

  expect(screen.getByText('Amex •••• 0042 · Corte 15 · Pago 02')).toBeTruthy();
});

test('emits edit and remove from its actions', async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CreditCardDetailCard, { inputs, on: { edit, remove } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Editar' }));
  await user.press(screen.getByRole('button', { name: 'Eliminar' }));

  expect(edit).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledTimes(1);
});
