import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { NotificationItem, type NotificationRow } from '@src/app/shared/molecules/notification-item/notification-item.ts';

const row: NotificationRow = {
  id: 'n1',
  icon: 'credit_card',
  tone: 'primary',
  category: 'Tarjetas',
  when: 'Ayer',
  title: 'Fecha de corte',
  preview: 'Saldo $1.000',
  description: 'El ciclo cierra con $1.000.',
  unread: true,
  action: 'Ver tarjeta',
};

const toggle = () => userEvent.setup().press(screen.getByRole('button', { name: /Fecha de corte/ }));

test('starts expanded when unread, with its mark', async () => {
  await render(NotificationItem, { inputs: { row } });

  expect(screen.getByText('Tarjetas')).toBeTruthy();
  expect(screen.getByText('• Ayer')).toBeTruthy();
  expect(screen.getByTestId('unread-dot')).toBeTruthy();
  expect(screen.getByText(row.description)).toBeTruthy();
  expect(screen.queryByText(row.preview)).toBeNull();
});

test('collapses to one line and expands again, keeping the mark', async () => {
  await render(NotificationItem, { inputs: { row } });

  await toggle();
  expect(screen.getByText(row.preview)).toBeTruthy();
  expect(screen.queryByText(row.description)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Ver tarjeta' })).toBeNull();
  expect(screen.getByTestId('unread-dot')).toBeTruthy();

  await toggle();
  expect(screen.getByText(row.description)).toBeTruthy();
});

test('starts collapsed and unmarked when read', async () => {
  await render(NotificationItem, { inputs: { row: { ...row, unread: false } } });

  expect(screen.getByText(row.preview)).toBeTruthy();
  expect(screen.queryByTestId('unread-dot')).toBeNull();
});

test('emits open from its link', async () => {
  const open = vi.fn();
  await render(NotificationItem, { inputs: { row }, on: { open } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Ver tarjeta' }));

  expect(open).toHaveBeenCalledTimes(1);
});

test('offers no button without a link', async () => {
  await render(NotificationItem, { inputs: { row: { ...row, action: undefined } } });

  expect(screen.getAllByRole('button')).toHaveLength(1);
});
