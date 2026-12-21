import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import {
  CardSubscriptionRow,
  CardSubscriptionsSection,
} from '@src/app/shared/organisms/card-subscriptions-section/card-subscriptions-section.ts';

const rows: readonly CardSubscriptionRow[] = [
  { id: 'a', name: 'Netflix Plan Estándar', charge: 'Cobro día 10 · Mensual', amount: '$44.900', status: 'active' },
  { id: 'b', name: 'iCloud+ 200GB', charge: 'Cobro 25 Mar · Anual', amount: '$154.800', status: 'suspended' },
  { id: 'c', name: 'Spotify Duo', charge: 'Cobro día 18 · Mensual', amount: '$21.900', status: 'active' },
];

test('shows the count of active ones and every row, suspended ones included', async () => {
  await render(CardSubscriptionsSection, { inputs: { rows, activeCount: 2 } });

  expect(screen.getByText('Suscripciones · 2')).toBeTruthy();
  expect(screen.getByText('Netflix Plan Estándar')).toBeTruthy();
  expect(screen.getByText('iCloud+ 200GB')).toBeTruthy();
  expect(screen.getByText('Suspendida')).toBeTruthy();
  expect(screen.getByText('Cobro 25 Mar · Anual')).toBeTruthy();
});

test('says there are no subscriptions and keeps the add action', async () => {
  await render(CardSubscriptionsSection, { inputs: { rows: [], activeCount: 0 } });

  expect(screen.getByText('No hay suscripciones en esta tarjeta')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Agregar suscripción' })).toBeTruthy();
});

test('says the subscriptions could not be read, in place of the rows', async () => {
  await render(CardSubscriptionsSection, { inputs: { rows, activeCount: 2, failed: true } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('No se pudieron cargar las suscripciones.')).toBeTruthy();
  expect(screen.queryByText('Netflix Plan Estándar')).toBeNull();
});

test('emits add, and the id of the row pressed', async () => {
  const add = vi.fn();
  const open = vi.fn();
  await render(CardSubscriptionsSection, { inputs: { rows, activeCount: 2 }, on: { add, open } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Agregar suscripción' }));
  await user.press(screen.getByRole('button', { name: 'Spotify Duo' }));

  expect(add).toHaveBeenCalledTimes(1);
  expect(open).toHaveBeenCalledExactlyOnceWith('c');
});
