import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CardSubscriptionSheet } from '@src/app/shared/organisms/card-subscription-sheet/card-subscription-sheet.ts';

const inputs = {
  name: 'Netflix Plan Estándar',
  status: 'active' as const,
  amount: '$44.900',
  frequency: 'Mensual',
  charge: 'Día 10 de cada mes',
};

const actions = () =>
  ['Modificar', 'Suspender', 'Reanudar', 'Cancelar', 'Reactivar'].filter((name) => screen.queryByRole('button', { name }));

test('shows the name, the state, the value, the frequency and the charge date', async () => {
  await render(CardSubscriptionSheet, { inputs });

  expect(screen.getByText('Netflix Plan Estándar')).toBeTruthy();
  expect(screen.getByText('Suscripción activa')).toBeTruthy();
  expect(screen.getByText('$44.900')).toBeTruthy();
  expect(screen.getByText('Mensual')).toBeTruthy();
  expect(screen.getByText('Día 10 de cada mes')).toBeTruthy();
});

test('an active subscription offers modify, suspend and cancel', async () => {
  await render(CardSubscriptionSheet, { inputs });

  expect(actions()).toEqual(['Modificar', 'Suspender', 'Cancelar']);
});

test('a suspended subscription offers modify, resume and cancel', async () => {
  await render(CardSubscriptionSheet, { inputs: { ...inputs, status: 'suspended' } });

  expect(screen.getByText('Suscripción suspendida')).toBeTruthy();
  expect(actions()).toEqual(['Modificar', 'Reanudar', 'Cancelar']);
});

test('a cancelled subscription offers modify and reactivate', async () => {
  await render(CardSubscriptionSheet, { inputs: { ...inputs, status: 'cancelled' } });

  expect(screen.getByText('Suscripción cancelada')).toBeTruthy();
  expect(actions()).toEqual(['Modificar', 'Reactivar']);
});

test('emits the action pressed', async () => {
  const modify = vi.fn();
  const suspend = vi.fn();
  const cancel = vi.fn();
  await render(CardSubscriptionSheet, { inputs, on: { modify, suspend, cancel } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Modificar' }));
  await user.press(screen.getByRole('button', { name: 'Suspender' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect([modify, suspend, cancel].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 1]);
});

test('emits resume and reactivate', async () => {
  const resume = vi.fn();
  const reactivate = vi.fn();
  await render(CardSubscriptionSheet, { inputs: { ...inputs, status: 'suspended' }, on: { resume } });
  await userEvent.setup().press(screen.getByRole('button', { name: 'Reanudar' }));
  expect(resume).toHaveBeenCalledTimes(1);

  await render(CardSubscriptionSheet, { inputs: { ...inputs, status: 'cancelled' }, on: { reactivate } });
  await userEvent.setup().press(screen.getByRole('button', { name: 'Reactivar' }));
  expect(reactivate).toHaveBeenCalledTimes(1);
});

test('shows why a change failed', async () => {
  await render(CardSubscriptionSheet, { inputs: { ...inputs, error: 'No se pudo cambiar el estado' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('No se pudo cambiar el estado')).toBeTruthy();
});
