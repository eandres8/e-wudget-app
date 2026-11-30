import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { PageHeader } from '@src/app/shared/organisms/page-header/page-header.ts';

test('shows the title and the notifications button', async () => {
  await render(PageHeader, { inputs: { title: 'Mis Préstamos' } });

  expect(screen.getByRole('header', { name: 'Mis Préstamos' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeTruthy();
});

test('draws the unread dot only when there are notifications', async () => {
  await render(PageHeader, { inputs: { title: 'Mis Préstamos', hasNotifications: false } });
  expect(screen.queryByLabelText('Sin leer')).toBeNull();
});

test('draws the unread dot when there are notifications', async () => {
  await render(PageHeader, { inputs: { title: 'Mis Préstamos', hasNotifications: true } });
  expect(screen.getByLabelText('Sin leer')).toBeTruthy();
});

test('emits notificationsPress when the bell is pressed', async () => {
  const notificationsPress = vi.fn();
  await render(PageHeader, { inputs: { title: 'Mis Préstamos' }, on: { notificationsPress } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Notificaciones' }));

  expect(notificationsPress).toHaveBeenCalledTimes(1);
});
