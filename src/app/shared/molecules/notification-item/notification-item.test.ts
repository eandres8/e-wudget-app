import { Component, signal } from '@angular/core';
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

test('starts collapsed even when unread, with its mark', async () => {
  await render(NotificationItem, { inputs: { row } });

  expect(screen.getByText('Tarjetas')).toBeTruthy();
  expect(screen.getByText('• Ayer')).toBeTruthy();
  expect(screen.getByTestId('unread-dot')).toBeTruthy();
  expect(screen.getByText(row.preview)).toBeTruthy();
  expect(screen.queryByText(row.description)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Ver tarjeta' })).toBeNull();
});

test('expands and collapses again', async () => {
  await render(NotificationItem, { inputs: { row } });

  await toggle();
  expect(screen.getByText(row.description)).toBeTruthy();
  expect(screen.queryByText(row.preview)).toBeNull();

  await toggle();
  expect(screen.getByText(row.preview)).toBeTruthy();
  expect(screen.queryByText(row.description)).toBeNull();
});

test('has no mark when read', async () => {
  await render(NotificationItem, { inputs: { row: { ...row, unread: false } } });

  expect(screen.getByText(row.preview)).toBeTruthy();
  expect(screen.queryByTestId('unread-dot')).toBeNull();
});

@Component({
  selector: 'item-host',
  imports: [NotificationItem],
  template: '<notification-item [row]="row()" (read)="read()" />',
})
class Host {
  readonly row = signal(row);
  reads = 0;
  read(): void {
    this.reads++;
    this.row.update((current) => ({ ...current, unread: false }));
  }
}

test('stays expanded once it is marked as read, and reports it once', async () => {
  const view = await render(Host);

  await toggle();

  expect(screen.queryByTestId('unread-dot')).toBeNull();
  expect(screen.getByText(row.description)).toBeTruthy();
  await toggle();
  await toggle();
  expect(view.componentRef.instance.reads).toBe(1);
});

test('expanding one already read reports nothing', async () => {
  const read = vi.fn();
  await render(NotificationItem, { inputs: { row: { ...row, unread: false } }, on: { read } });

  await toggle();

  expect(read).not.toHaveBeenCalled();
});

test('emits open from its link', async () => {
  const open = vi.fn();
  await render(NotificationItem, { inputs: { row }, on: { open } });

  await toggle();
  await userEvent.setup().press(screen.getByRole('button', { name: 'Ver tarjeta' }));

  expect(open).toHaveBeenCalledTimes(1);
});

test('offers no button without a link', async () => {
  await render(NotificationItem, { inputs: { row: { ...row, action: undefined } } });
  await toggle();

  expect(screen.getAllByRole('button')).toHaveLength(1);
});
