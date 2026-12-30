import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import type { NotificationRow } from '@src/app/shared/molecules/notification-item/notification-item.ts';
import { NotificationList } from '@src/app/shared/organisms/notification-list/notification-list.ts';

const row: NotificationRow = {
  id: 'n1',
  icon: 'credit_card',
  tone: 'primary',
  category: 'Tarjetas',
  when: 'Ayer',
  title: 'Fecha de corte',
  preview: 'Saldo $1.000',
  description: 'El ciclo cierra.',
  unread: true,
  action: 'Ver tarjeta',
};

test('offers the three filters and reports the one pressed', async () => {
  const filterChosen = vi.fn();
  await render(NotificationList, { inputs: { rows: [row], filter: 'all' }, on: { filterChosen } });
  const user = userEvent.setup();

  expect(screen.getByRole('button', { name: 'Todas' })).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Tarjetas' }));
  await user.press(screen.getByRole('button', { name: 'Servicios' }));

  expect(filterChosen.mock.calls).toEqual([['cards'], ['services']]);
});

test('reports the id of the notification whose link is pressed', async () => {
  const open = vi.fn();
  await render(NotificationList, { inputs: { rows: [row], filter: 'all' }, on: { open } });

  await userEvent.setup().press(screen.getByRole('button', { name: /Fecha de corte/ }));
  await userEvent.setup().press(screen.getByRole('button', { name: 'Ver tarjeta' }));

  expect(open).toHaveBeenCalledWith('n1');
});

test('says there is nothing at all', async () => {
  await render(NotificationList, { inputs: { rows: [], filter: 'all' } });

  expect(screen.getByText('No tienes notificaciones')).toBeTruthy();
});

test('says the chosen category is empty', async () => {
  await render(NotificationList, { inputs: { rows: [], filter: 'services' } });

  expect(screen.getByText('No hay notificaciones en esta categoría')).toBeTruthy();
});

test('reports the id of the unread notification that is expanded', async () => {
  const read = vi.fn();
  await render(NotificationList, { inputs: { rows: [row], filter: 'all' }, on: { read } });

  await userEvent.setup().press(screen.getByRole('button', { name: /Fecha de corte/ }));

  expect(read.mock.calls).toEqual([['n1']]);
});
