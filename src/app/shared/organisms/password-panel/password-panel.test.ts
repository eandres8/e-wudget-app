import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { PasswordPanel } from '@src/app/shared/organisms/password-panel/password-panel.ts';

test('offers only to add while there is no password', async () => {
  const start = vi.fn();
  await render(PasswordPanel, { on: { start } });
  expect(screen.queryByRole('button', { name: 'Modificar' })).toBeNull();

  await userEvent.setup().press(screen.getByRole('button', { name: 'Agregar contraseña de cifrado' }));
  expect(start).toHaveBeenCalledWith('add');
});

test('offers to change or remove an active password', async () => {
  const start = vi.fn();
  await render(PasswordPanel, { inputs: { enabled: true }, on: { start } });
  expect(screen.getByText('Activa')).toBeTruthy();

  const user = userEvent.setup();
  await user.press(screen.getByRole('button', { name: 'Modificar' }));
  await user.press(screen.getByRole('button', { name: 'Quitar' }));
  expect(start.mock.calls).toEqual([['change'], ['remove']]);
});

test('asks for the new password when adding, and shows the error it is given', async () => {
  const submitted = vi.fn();
  await render(PasswordPanel, {
    inputs: { mode: 'add', error: 'Ingresa una contraseña' },
    on: { submitted },
  });
  expect(screen.getByLabelText('Contraseña nueva')).toBeTruthy();
  expect(screen.queryByLabelText('Contraseña actual')).toBeNull();
  expect(screen.getByText('Ingresa una contraseña')).toBeTruthy();

  await userEvent.setup().press(screen.getByRole('button', { name: 'Activar cifrado' }));
  expect(submitted).toHaveBeenCalledOnce();
});

test('asks only for the current password when removing', async () => {
  await render(PasswordPanel, { inputs: { enabled: true, mode: 'remove' } });
  expect(screen.getByLabelText('Contraseña actual')).toBeTruthy();
  expect(screen.queryByLabelText('Contraseña nueva')).toBeNull();
});
