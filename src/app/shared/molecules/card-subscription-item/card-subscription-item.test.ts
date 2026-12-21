import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CardSubscriptionItem } from '@src/app/shared/molecules/card-subscription-item/card-subscription-item.ts';

const inputs = {
  name: 'Netflix Plan Estándar',
  charge: 'Cobro día 10 · Mensual',
  amount: '$44.900',
  status: 'active' as const,
};

test('shows the name, the charge, the value and the state', async () => {
  await render(CardSubscriptionItem, { inputs });

  expect(screen.getByText('Netflix Plan Estándar')).toBeTruthy();
  expect(screen.getByText('Cobro día 10 · Mensual')).toBeTruthy();
  expect(screen.getByText('$44.900')).toBeTruthy();
  expect(screen.getByText('Activa')).toBeTruthy();
});

test('tells the three states apart by their word', async () => {
  await render(CardSubscriptionItem, { inputs: { ...inputs, status: 'suspended' } });
  expect(screen.getByText('Suspendida')).toBeTruthy();
  expect(screen.queryByText('Activa')).toBeNull();
});

test('a cancelled subscription says so', async () => {
  await render(CardSubscriptionItem, { inputs: { ...inputs, status: 'cancelled' } });

  expect(screen.getByText('Cancelada')).toBeTruthy();
});

test('is a button named after the service that emits press', async () => {
  const press = vi.fn();
  await render(CardSubscriptionItem, { inputs, on: { press } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Netflix Plan Estándar' }));

  expect(press).toHaveBeenCalledTimes(1);
});
