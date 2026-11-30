import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { ConfirmDialog } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';

const inputs = { title: 'Eliminar préstamo', message: '¿Eliminar el préstamo de Davivienda?' };

test('shows the title, the message and both actions when visible', async () => {
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true } });

  expect(screen.getByText('Eliminar préstamo')).toBeTruthy();
  expect(screen.getByText('¿Eliminar el préstamo de Davivienda?')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
});

test('draws nothing while hidden', async () => {
  await render(ConfirmDialog, { inputs });

  expect(screen.queryByText('Eliminar préstamo')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
});

test('emits confirmed and cancelled from its actions', async () => {
  const confirmed = vi.fn();
  const cancelled = vi.fn();
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true }, on: { confirmed, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Eliminar' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(confirmed).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('cancels when pressing outside the card', async () => {
  const cancelled = vi.fn();
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true }, on: { cancelled } });

  await userEvent.setup().press(screen.getByLabelText('Cerrar'));

  expect(cancelled).toHaveBeenCalledTimes(1);
});
