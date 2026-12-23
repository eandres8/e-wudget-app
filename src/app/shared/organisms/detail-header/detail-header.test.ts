import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { DetailHeader } from '@src/app/shared/organisms/detail-header/detail-header.ts';

test('shows the title as a header', async () => {
  await render(DetailHeader, { inputs: { title: 'Detalle del Préstamo' } });

  expect(screen.getByRole('header', { name: 'Detalle del Préstamo' })).toBeTruthy();
});

test('emits back and edit from their buttons', async () => {
  const back = vi.fn();
  const edit = vi.fn();
  await render(DetailHeader, { inputs: { title: 'Detalle del Préstamo' }, on: { back, edit } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Volver' }));
  await user.press(screen.getByRole('button', { name: 'Editar préstamo' }));

  expect(back).toHaveBeenCalledTimes(1);
  expect(edit).toHaveBeenCalledTimes(1);
});

test('hides the edit button when not editable', async () => {
  await render(DetailHeader, { inputs: { title: 'Detalle del Préstamo', editable: false } });

  expect(screen.queryByRole('button', { name: 'Editar préstamo' })).toBeNull();
});

test('names the edit action after what is edited', async () => {
  await render(DetailHeader, { inputs: { title: 'Detalle de Tarjeta', editLabel: 'Editar tarjeta' } });

  expect(screen.getByRole('button', { name: 'Editar tarjeta' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar préstamo' })).toBeNull();
});

test('shows the subtitle under the title when given one', async () => {
  await render(DetailHeader, { inputs: { title: 'Notificaciones', subtitle: '2 sin leer' } });

  expect(screen.getByRole('header', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.getByText('2 sin leer')).toBeTruthy();
});
