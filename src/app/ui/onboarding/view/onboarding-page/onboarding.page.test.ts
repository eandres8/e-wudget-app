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

const renderOnboarding = (providers: unknown[] = []) =>
  render(OnboardingPage, { providers: [provideCoreMocks(), ...providers] as never });

test('starts on the groups step with the presets selected', async () => {
  await renderOnboarding();

  expect(screen.getByText('Paso 1 de 2')).toBeTruthy();
  expect(screen.getByText('¿Qué grupos administras?')).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Mi Casa' }).props['accessibilityState']).toMatchObject({
    checked: true,
  });
});

test('adds a custom group, selected', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('¿Otro grupo?'), 'Finca');
  await user.press(screen.getByRole('button', { name: 'Agregar' }));

  expect(screen.getByRole('checkbox', { name: 'Finca' }).props['accessibilityState']).toMatchObject({
    checked: true,
  });
});

test('will not continue without a group', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  for (const name of ['Mi Casa', 'Casa Familia', 'Apto Arrendado']) {
    await user.press(screen.getByRole('checkbox', { name }));
  }
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));

  expect(screen.getByText('Elige al menos un grupo')).toBeTruthy();
  expect(screen.getByText('Paso 1 de 2')).toBeTruthy();
});

test('goes to the services and back', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  expect(screen.getByText('Servicios que debes pagar')).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Edificio' }).props['accessibilityState']).toMatchObject({
    checked: false,
  });

  await user.press(screen.getByRole('button', { name: 'Volver a Grupos' }));
  expect(screen.getByText('¿Qué grupos administras?')).toBeTruthy();
});

test('finishing stores the chosen groups and services', async () => {
  const repository = new MockSetupRepository();
  await renderOnboarding([{ provide: SetupRepository, useValue: repository }]);
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar FinanzApp' }));

  await waitFor(() => expect(repository.saved).toBeDefined());
  expect(repository.saved?.groups.map((group) => group.id)).toEqual([
    'mi-casa',
    'casa-familia',
    'apto-arriendo',
  ]);
  expect(repository.saved?.services.map((service) => service.id)).not.toContain('administracion');
});

test('the app shows the setup first, then the dashboard once it is done', async () => {
  await render(App, { providers: [provideCoreMocks(), router()] });
  const user = userEvent.setup();

  await waitFor(() => expect(screen.getByText('¿Qué grupos administras?')).toBeTruthy());
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar FinanzApp' }));

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
});

test('the app skips the setup when it was already done', async () => {
  const done = new MockSetupRepository();
  await done.complete({ groups: [], services: [] } as never);
  await render(App, {
    providers: [provideCoreMocks(), router(), { provide: SetupRepository, useValue: done }],
  });

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  expect(screen.queryByText('¿Qué grupos administras?')).toBeNull();
});

test('the bottom bar moves between the dashboard and settings', async () => {
  const done = new MockSetupRepository();
  await done.complete({ groups: [], services: [] } as never);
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
  await done.complete({ groups: [], services: [] } as never);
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
  const skip = () => [screen.queryByText(/omitir/i), screen.queryByRole('button', { name: /omitir/i }), screen.queryByRole('link', { name: /omitir/i })];

  expect(skip()).toEqual([null, null, null]);

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  expect(screen.getByText('Paso 2 de 2')).toBeTruthy();
  expect(skip()).toEqual([null, null, null]);
});

test('does not add a group with the name reserved for loans', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('¿Otro grupo?'), 'Préstamo');
  await user.press(screen.getByRole('button', { name: 'Agregar' }));

  expect(screen.queryByRole('checkbox', { name: 'Préstamo' })).toBeNull();
  expect(screen.getByText('Ese nombre está reservado para los préstamos')).toBeTruthy();
});
