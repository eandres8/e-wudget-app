import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { PaymentForm } from '@src/app/shared/organisms/payment-form/payment-form.ts';

const inputs = { title: 'Cuota #13', due: '05 Dic 2026', amount: '$620.000' };

test('summarises the installment to pay', async () => {
  await render(PaymentForm, { inputs });

  expect(screen.getByText('Cuota #13')).toBeTruthy();
  expect(screen.getByText('Vence: 05 Dic 2026')).toBeTruthy();
  expect(screen.getByText('$620.000')).toBeTruthy();
});

test('emits confirmed and cancelled from its buttons', async () => {
  const confirmed = vi.fn();
  const cancelled = vi.fn();
  await render(PaymentForm, { inputs, on: { confirmed, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Confirmar pago' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(confirmed).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('shows the suggested balance, lets it be changed and shows the error', async () => {
  const balanceChange = vi.fn();
  await render(PaymentForm, {
    inputs: { ...inputs, balance: '13580000', error: 'No se pudo.' },
    on: { balanceChange },
  });
  const field = screen.getByLabelText('Saldo después del pago');
  expect(field.props['text']).toBe('13.580.000');

  await userEvent.setup().type(field, '1');

  expect(balanceChange).toHaveBeenLastCalledWith('135800001');
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('No se pudo.')).toBeTruthy();
});

test('confirms nothing while busy', async () => {
  const confirmed = vi.fn();
  const cancelled = vi.fn();
  await render(PaymentForm, { inputs: { ...inputs, busy: true }, on: { confirmed, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Confirmar pago' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(confirmed).not.toHaveBeenCalled();
  expect(cancelled).not.toHaveBeenCalled();
});
