import { Injectable, inject } from '@angular/core';
import { expect, test } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { SettingsPage } from '@src/app/ui/settings/view/settings-page/settings.page.ts';

/** Stands in for the reset: counts the calls, bumps the generation like the real one, and can be told to fail. */
@Injectable()
class FakeDatabaseReset {
  private readonly generation = inject(DatabaseGeneration);
  calls = 0;
  fails = false;
  release: (() => void) | undefined;

  async reset(): Promise<Result<void>> {
    this.calls++;
    if (this.release === undefined) await Promise.resolve();
    else await new Promise<void>((resolve) => (this.release = resolve));
    if (this.fails) return Result.fail(new Error('locked'));
    this.generation.bump();
    return Result.ok(undefined);
  }
}

let reset: FakeDatabaseReset;
let generation: DatabaseGeneration;

const renderSettings = async () => {
  const view = await render(SettingsPage, {
    providers: [provideCoreMocks(), FakeDatabaseReset, { provide: DatabaseResetService, useExisting: FakeDatabaseReset }],
  });
  reset = view.componentRef.injector.get(FakeDatabaseReset);
  generation = view.componentRef.injector.get(DatabaseGeneration);
  await waitFor(() => expect(screen.getByText('Mi Casa')).toBeTruthy());
  return userEvent.setup();
};

test('lists the tags first, with the form to create one', async () => {
  await renderSettings();
  expect(screen.getByText('Ajustes')).toBeTruthy();
  expect(screen.getByText('Crear nueva etiqueta')).toBeTruthy();
  expect(screen.getByText('Familia')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
});

test('lists the three system tags with no way to edit or delete them, and does not count them', async () => {
  await renderSettings();

  for (const name of ['Préstamos', 'Tarjeta de Crédito', 'Cuota']) {
    expect(screen.getByText(name)).toBeTruthy();
    expect(screen.queryByRole('button', { name: `Editar ${name}` })).toBeNull();
    expect(screen.queryByRole('button', { name: `Eliminar ${name}` })).toBeNull();
  }
  expect(screen.getAllByText('Sistema')).toHaveLength(3);
  expect(screen.getByText('3 activos')).toBeTruthy();
});

test('refuses a reserved name', async () => {
  const user = await renderSettings();
  await user.type(screen.getByLabelText('Nombre de la etiqueta'), 'prestamos');
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() =>
    expect(screen.getByText('Ese nombre está reservado para las etiquetas del sistema')).toBeTruthy(),
  );
  expect(screen.getByText('3 activos')).toBeTruthy();
});

test('can delete every tag of its own, the last one included', async () => {
  const user = await renderSettings();
  for (const name of ['Mi Casa', 'Familia', 'Arriendo']) {
    await user.press(screen.getByRole('button', { name: `Eliminar ${name}` }));
    await user.press(screen.getByRole('button', { name: 'Sí, eliminar' }));
    await waitFor(() => expect(screen.queryByText(name)).toBeNull());
  }

  expect(screen.getByText('0 activos')).toBeTruthy();
  expect(screen.getByText('Aún no tienes etiquetas propias')).toBeTruthy();
  expect(screen.getByText('Préstamos')).toBeTruthy();
});

test('switches to the services', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Servicios' }));

  await waitFor(() => expect(screen.getByText('Crear nuevo servicio')).toBeTruthy());
  expect(screen.getByText('Luz / Energía')).toBeTruthy();
});

test('creates a tag', async () => {
  const user = await renderSettings();
  await user.type(screen.getByLabelText('Nombre de la etiqueta'), 'Finca');
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() => expect(screen.getByText('Finca')).toBeTruthy());
  expect(screen.getByText('4 activos')).toBeTruthy();
});

test('asks for a name before saving', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() => expect(screen.getByText('Ingresa un nombre')).toBeTruthy());
});

test('edits a tag', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Editar Familia' }));
  expect(screen.getByText('Editar etiqueta')).toBeTruthy();

  await user.type(screen.getByLabelText('Nombre de la etiqueta'), ' Extensa');
  await user.press(screen.getByRole('button', { name: 'Guardar cambios' }));

  await waitFor(() => expect(screen.getByText('Familia Extensa')).toBeTruthy());
  expect(screen.getByText('Crear nueva etiqueta')).toBeTruthy();
});

test('deletes a tag after confirming', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Eliminar Familia' }));
  await user.press(screen.getByRole('button', { name: 'Sí, eliminar' }));

  await waitFor(() => expect(screen.queryByText('Familia')).toBeNull());
  expect(screen.getByText('2 activos')).toBeTruthy();
});

test('keeps the tag when the removal is not confirmed', async () => {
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
  expect(screen.queryByText('Crear nueva etiqueta')).toBeNull();
  expect(screen.getByText('Sin contraseña')).toBeTruthy();
  expect(screen.getByText('Sin clave')).toBeTruthy();
});

test('goes back to the catalog', async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Etiquetas' }));
  await waitFor(() => expect(screen.getByText('Crear nueva etiqueta')).toBeTruthy());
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

const askToDelete = async () => {
  const user = await openDatabase();
  await user.press(screen.getByRole('button', { name: 'Eliminar archivo SQLite' }));
  return user;
};
const field = () => screen.getByLabelText('Escribe ewudget.db para confirmar');
const confirm = () => screen.getByRole('button', { name: 'Eliminar' });
const isDisabled = (node: { props: Record<string, unknown> }) =>
  (node.props['accessibilityState'] as { disabled?: boolean } | undefined)?.disabled === true;

test('the deletion stays disabled while the text is wrong', async () => {
  const user = await askToDelete();

  for (const wrong of ['ewudget', 'EWUDGET.DB']) {
    await user.clear(field());
    await user.type(field(), wrong);
    expect(isDisabled(confirm())).toBe(true);
  }
  await user.press(confirm());

  expect(reset.calls).toBe(0);
});

test('typing the file name enables the deletion and resets the database', async () => {
  const user = await askToDelete();
  await user.type(field(), 'ewudget.db');
  expect(isDisabled(confirm())).toBe(false);

  await user.press(confirm());

  await waitFor(() => expect(generation.value()).toBe(1));
  expect(reset.calls).toBe(1);
});

test('cancelling deletes nothing and clears the field on reopening', async () => {
  const user = await askToDelete();
  await user.type(field(), 'ewudget.db');

  await user.press(screen.getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
  await user.press(screen.getByRole('button', { name: 'Eliminar archivo SQLite' }));

  expect(isDisabled(confirm())).toBe(true);
  expect(reset.calls).toBe(0);
  expect(generation.value()).toBe(0);
});

test('a failed reset keeps the dialog open with the error', async () => {
  const user = await askToDelete();
  reset.fails = true;
  await user.type(field(), 'ewudget.db');

  await user.press(confirm());

  await waitFor(() =>
    expect(screen.getByText('No se pudo eliminar la base de datos. Intenta de nuevo.')).toBeTruthy(),
  );
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(generation.value()).toBe(0);
  expect(isDisabled(confirm())).toBe(false);
});

test('pressing twice resets once', async () => {
  const user = await askToDelete();
  reset.release = () => undefined;
  await user.type(field(), 'ewudget.db');

  await user.press(confirm());
  await user.press(screen.getByRole('button', { name: 'Eliminando…' }));
  reset.release?.();

  await waitFor(() => expect(generation.value()).toBe(1));
  expect(reset.calls).toBe(1);
});

test('warns that the loans are lost too, on the card and in the dialog', async () => {
  await askToDelete();

  expect(screen.getByText(/con tus movimientos y préstamos/)).toBeTruthy();
  expect(screen.getByText(/etiquetas, servicios, movimientos y préstamos/)).toBeTruthy();
});

const NOTICE = 'Registra su primer pago y te avisaremos el próximo mes';

test('creating a service explains when it will be told, and editing one does not', async () => {
  const user = await renderSettings();
  await user.press(screen.getByRole('button', { name: 'Servicios' }));
  await user.type(screen.getByLabelText('Nombre del servicio'), 'Telefonía');
  await user.press(screen.getByRole('button', { name: 'Guardar' }));
  await waitFor(() => expect(screen.getByText(NOTICE)).toBeTruthy());

  await user.press(screen.getByRole('button', { name: 'Editar Telefonía' }));
  expect(screen.queryByText(NOTICE)).toBeNull();
  await user.type(screen.getByLabelText('Nombre del servicio'), ' móvil');
  await user.press(screen.getByRole('button', { name: 'Guardar cambios' }));

  await waitFor(() => expect(screen.getByText('Telefonía móvil')).toBeTruthy());
  expect(screen.queryByText(NOTICE)).toBeNull();
});

test('creating a tag explains nothing', async () => {
  const user = await renderSettings();
  await user.type(screen.getByLabelText('Nombre de la etiqueta'), 'Finca');
  await user.press(screen.getByRole('button', { name: 'Guardar' }));

  await waitFor(() => expect(screen.getByText('Finca')).toBeTruthy());
  expect(screen.queryByText(NOTICE)).toBeNull();
});
