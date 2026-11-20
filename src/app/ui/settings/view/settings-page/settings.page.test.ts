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

const openDatabase = async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Datos' }));
  await waitFor(() => expect(screen.getByText('ewudget.db')).toBeTruthy());
  return user;
};

test('shows the database in place of the catalog', async () => {
  await openDatabase();
  expect(screen.getByText('Almacenamiento local · 148 KB')).toBeTruthy();
  expect(screen.getByText('24')).toBeTruthy();
  expect(screen.queryByText('Crear nuevo grupo')).toBeNull();
  expect(screen.getByText('Sin contraseña')).toBeTruthy();
  expect(screen.getByText('Sin clave')).toBeTruthy();
});

test('goes back to the catalog', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Grupos' }));
  await waitFor(() => expect(screen.getByText('Crear nuevo grupo')).toBeTruthy());
});

test('adds and removes a mock password', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Agregar contraseña de cifrado' }));
  await user.type(screen.getByLabelText('Contraseña nueva'), 'secreto');
  await user.press(screen.getByRole('button', { name: 'Activar cifrado' }));

  await waitFor(() => expect(screen.getByText('Protegida')).toBeTruthy());
  await user.press(screen.getByRole('button', { name: 'Quitar' }));
  await user.type(screen.getByLabelText('Contraseña actual'), 'secreto');
  await user.press(screen.getByRole('button', { name: 'Quitar clave' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Agregar contraseña de cifrado' })).toBeTruthy());
});

test('asks for a password before adding it', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Agregar contraseña de cifrado' }));
  await user.type(screen.getByLabelText('Contraseña nueva'), '123');
  await user.press(screen.getByRole('button', { name: 'Activar cifrado' }));

  await waitFor(() => expect(screen.getByText('Ingresa una contraseña de al menos 6 caracteres')).toBeTruthy());
  expect(screen.queryByText('Protegida')).toBeNull();
});

test('confirming the database deletion keeps every record', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Eliminar archivo SQLite' }));
  await user.press(screen.getByRole('button', { name: 'Sí, eliminar' }));

  expect(screen.getByText('24')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Grupos' }));
  await waitFor(() => expect(screen.getByText('Mi Casa')).toBeTruthy());
});

test('keeping the database closes the confirmation', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Eliminar archivo SQLite' }));
  await user.press(screen.getByRole('button', { name: 'No, conservar' }));
  expect(screen.getByText('ewudget.db')).toBeTruthy();
});
