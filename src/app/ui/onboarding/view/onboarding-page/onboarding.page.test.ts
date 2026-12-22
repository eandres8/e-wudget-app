import { withComponentInputBinding } from '@angular/router';
import { provideNativeRouter } from '@ng-native/router';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { MockSetupRepository } from '@src/app/core/repositories/setup/mock-setup.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { App } from '@src/app/app.ts';
import { routes } from '@src/app/app.routes.ts';
import { OnboardingPage } from '@src/app/ui/onboarding/view/onboarding-page/onboarding.page.ts';

const router = () => provideNativeRouter(routes, withComponentInputBinding());

const welcome = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('¿Cómo te llamas?'), 'Ana');
  await user.type(screen.getByLabelText('Nombre de la base de datos'), 'Mi Casa');
  await user.press(screen.getByRole('button', { name: 'Continuar a Etiquetas' }));
};

const renderOnboarding = (providers: unknown[] = []) =>
  render(OnboardingPage, { providers: [provideCoreMocks(), ...providers] as never });

test('starts on the welcome step, with no way back', async () => {
  await renderOnboarding();

  expect(screen.getByText('Paso 1 de 3')).toBeTruthy();
  expect(screen.getByText('¡Bienvenido a E-Wudget!')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /volver/i })).toBeNull();
});

test('will not leave the welcome with a bad name or alias', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Continuar a Etiquetas' }));
  expect(screen.getByText('Escribe tu nombre o alias')).toBeTruthy();

  await user.type(screen.getByLabelText('¿Cómo te llamas?'), 'Ana');
  await user.type(screen.getByLabelText('Nombre de la base de datos'), 'Cuentas año');
  await user.press(screen.getByRole('button', { name: 'Continuar a Etiquetas' }));
  expect(screen.getByText('Solo se permiten letras sin tilde ni ñ, números y espacios')).toBeTruthy();
  expect(screen.getByText('Paso 1 de 3')).toBeTruthy();
});

test('shows the tags with the presets selected after the welcome', async () => {
  await renderOnboarding();
  await welcome(userEvent.setup());

  expect(screen.getByText('Paso 2 de 3')).toBeTruthy();
  expect(screen.getByText('Etiquetas')).toBeTruthy();
  for (const name of ['Familia', 'Comida', 'Casa']) {
    expect(screen.getByRole('checkbox', { name }).props['accessibilityState']).toMatchObject({ checked: true });
  }
});

test('shows the system tags as information, with no checkbox and no action', async () => {
  await renderOnboarding();
  await welcome(userEvent.setup());

  expect(screen.getByText('Etiquetas del sistema')).toBeTruthy();
  for (const name of ['Préstamos', 'Tarjeta de Crédito', 'Cuota']) {
    expect(screen.getByText(name)).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name })).toBeNull();
    expect(screen.queryByRole('button', { name: `Editar ${name}` })).toBeNull();
  }
});

test('adds a custom tag, selected', async () => {
  await renderOnboarding();
  const user = userEvent.setup();
  await welcome(user);

  await user.type(screen.getByLabelText('¿Otra etiqueta?'), 'Ahorro');
  await user.press(screen.getByRole('button', { name: 'Agregar' }));

  expect(screen.getByRole('checkbox', { name: 'Ahorro' }).props['accessibilityState']).toMatchObject({
    checked: true,
  });
});

test('continues with every tag unmarked', async () => {
  await renderOnboarding();
  const user = userEvent.setup();
  await welcome(user);

  for (const name of ['Familia', 'Comida', 'Casa']) {
    await user.press(screen.getByRole('checkbox', { name }));
  }
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));

  expect(screen.getByText('Paso 3 de 3')).toBeTruthy();
});

test('goes to the services and back', async () => {
  await renderOnboarding();
  const user = userEvent.setup();
  await welcome(user);

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  expect(screen.getByText('Servicios que debes pagar')).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Edificio' }).props['accessibilityState']).toMatchObject({
    checked: false,
  });

  await user.press(screen.getByRole('button', { name: 'Volver a Etiquetas' }));
  expect(screen.getByText('¿Otra etiqueta?')).toBeTruthy();

  await user.press(screen.getByRole('button', { name: 'Volver a Bienvenida' }));
  expect(screen.getByText('Paso 1 de 3')).toBeTruthy();
  expect(screen.getByLabelText('¿Cómo te llamas?').props['text']).toBe('Ana');
});

test('finishing stores the chosen tags and services', async () => {
  const repository = new MockSetupRepository();
  await renderOnboarding([{ provide: SetupRepository, useValue: repository }]);
  const user = userEvent.setup();
  await welcome(user);

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar E-Wudget' }));

  await waitFor(() => expect(repository.saved).toBeDefined());
  expect(repository.saved?.profile.fullName).toBe('Ana');
  expect(repository.saved?.alias.fileName).toBe('Mi-Casa.db');
  expect(repository.saved?.tags.map((tag) => tag.id)).toEqual(['familia', 'comida', 'casa']);
  expect(repository.saved?.services.map((service) => service.id)).not.toContain('administracion');
});

test('the app shows the setup first, then the dashboard once it is done', async () => {
  await render(App, { providers: [provideCoreMocks(), router()] });
  const user = userEvent.setup();

  await waitFor(() => expect(screen.getByText('¡Bienvenido a E-Wudget!')).toBeTruthy());
  await welcome(user);
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar E-Wudget' }));

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
});

test('the app skips the setup when it was already done', async () => {
  const done = new MockSetupRepository();
  await done.complete({ tags: [], services: [] } as never);
  await render(App, {
    providers: [provideCoreMocks(), router(), { provide: SetupRepository, useValue: done }],
  });

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  expect(screen.queryByText('¿Otra etiqueta?')).toBeNull();
});

test('the bottom bar moves between the dashboard and settings', async () => {
  const done = new MockSetupRepository();
  await done.complete({ tags: [], services: [] } as never);
  await render(App, {
    providers: [provideCoreMocks(), router(), { provide: SetupRepository, useValue: done }],
  });
  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  const user = userEvent.setup();

  await user.press(screen.getByRole('tab', { name: 'Ajustes' }));
  await waitFor(() => expect(screen.queryByText('Andrés Gómez')).toBeNull());
  expect(screen.getByRole('tab', { name: 'Ajustes', selected: true })).toBeTruthy();

  await user.press(screen.getByRole('tab', { name: 'Inicio' }));
  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
});

test('the bottom bar reaches the loans view and marks its tab', async () => {
  const done = new MockSetupRepository();
  await done.complete({ tags: [], services: [] } as never);
  await render(App, {
    providers: [provideCoreMocks(), router(), { provide: SetupRepository, useValue: done }],
  });
  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  const user = userEvent.setup();

  await user.press(screen.getByRole('tab', { name: 'Préstamos' }));

  await waitFor(() => expect(screen.getByRole('header', { name: 'Mis Préstamos' })).toBeTruthy());
  expect(screen.getByRole('tab', { name: 'Préstamos', selected: true })).toBeTruthy();
  expect(screen.getByRole('tab', { name: 'Inicio', selected: false })).toBeTruthy();
  expect(screen.queryByText('Andrés Gómez')).toBeNull();

  await user.press(screen.getByRole('tab', { name: 'Inicio' }));
  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
});

test('offers no way to skip the setup, in either step', async () => {
  await renderOnboarding();
  const user = userEvent.setup();
  await welcome(user);
  const skip = () => [screen.queryByText(/omitir/i), screen.queryByRole('button', { name: /omitir/i }), screen.queryByRole('link', { name: /omitir/i })];

  expect(skip()).toEqual([null, null, null]);

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  expect(screen.getByText('Paso 3 de 3')).toBeTruthy();
  expect(skip()).toEqual([null, null, null]);
});

test('does not add a tag with a name the system reserves', async () => {
  await renderOnboarding();
  const user = userEvent.setup();
  await welcome(user);

  await user.type(screen.getByLabelText('¿Otra etiqueta?'), 'Préstamos');
  await user.press(screen.getByRole('button', { name: 'Agregar' }));

  expect(screen.queryByRole('checkbox', { name: 'Préstamos' })).toBeNull();
  expect(screen.getByText('Ese nombre está reservado para las etiquetas del sistema')).toBeTruthy();
});
