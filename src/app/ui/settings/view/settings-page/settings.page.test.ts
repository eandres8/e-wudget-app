import { expect, test } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { SettingsPage } from '@src/app/ui/settings/view/settings-page/settings.page.ts';

const renderSettings = async () => {
  await render(SettingsPage, { providers: [provideCoreMocks()] });
  await waitFor(() => expect(screen.getByText('Mi Casa')).toBeTruthy());
  return userEvent.setup();
};

test('lists the groups first, with the form to create one', async () => {
  await renderSettings();
  expect(screen.getByText('Ajustes')).toBeTruthy();
  expect(screen.getByText('Crear nuevo grupo')).toBeTruthy();
  expect(screen.getByText('Familia')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
});

test('switches to the services', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Servicios' }));

  await waitFor(() => expect(screen.getByText('Crear nuevo servicio')).toBeTruthy());
  expect(screen.getByText('Luz / Energía')).toBeTruthy();
});

test('creates a group', async () => {
  const user = await renderSettings();
  await user.type(screen.getByLabelText('Nombre del grupo'), 'Finca');
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() => expect(screen.getByText('Finca')).toBeTruthy());
  expect(screen.getByText('4 activos')).toBeTruthy();
});

test('asks for a name before saving', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() => expect(screen.getByText('Ingresa un nombre')).toBeTruthy());
});

test('edits a group', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Editar Familia' }));
  expect(screen.getByText('Editar grupo')).toBeTruthy();

  await user.type(screen.getByLabelText('Nombre del grupo'), ' Extensa');
  await user.press(screen.getByRole('button', { name: 'Guardar cambios' }));

  await waitFor(() => expect(screen.getByText('Familia Extensa')).toBeTruthy());
  expect(screen.getByText('Crear nuevo grupo')).toBeTruthy();
});

test('deletes a group after confirming', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Eliminar Familia' }));
  await user.press(screen.getByRole('button', { name: 'Sí, eliminar' }));

  await waitFor(() => expect(screen.queryByText('Familia')).toBeNull());
  expect(screen.getByText('2 activos')).toBeTruthy();
});

test('keeps the group when the removal is not confirmed', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Eliminar Familia' }));
  await user.press(screen.getByRole('button', { name: 'No, conservar' }));

  expect(screen.getByText('Familia')).toBeTruthy();
});
