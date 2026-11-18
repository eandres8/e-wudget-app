import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { MockSetupRepository } from '@src/app/core/repositories/mock-setup.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup.repository.ts';
import { App } from '@src/app/app.ts';
import { OnboardingPage } from '@src/app/ui/onboarding/view/onboarding-page/onboarding.page.ts';

const renderOnboarding = (providers: unknown[] = []) =>
  render(OnboardingPage, { providers: [provideCoreMocks(), ...providers] as never });

test('starts on the places step with the presets selected', async () => {
  await renderOnboarding();

  expect(screen.getByText('Paso 1 de 2')).toBeTruthy();
  expect(screen.getByText('¿Qué lugares administras?')).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Mi Casa' }).props['accessibilityState']).toMatchObject({
    checked: true,
  });
});

test('adds a custom place, selected', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('¿Otro lugar?'), 'Finca');
  await user.press(screen.getByRole('button', { name: 'Agregar' }));

  expect(screen.getByRole('checkbox', { name: 'Finca' }).props['accessibilityState']).toMatchObject({
    checked: true,
  });
});

test('will not continue without a place', async () => {
  await renderOnboarding();
  const user = userEvent.setup();

  for (const name of ['Mi Casa', 'Casa Familia', 'Apto Arrendado']) {
    await user.press(screen.getByRole('checkbox', { name }));
  }
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));

  expect(screen.getByText('Elige al menos un lugar')).toBeTruthy();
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

  await user.press(screen.getByRole('button', { name: 'Volver a Lugares' }));
  expect(screen.getByText('¿Qué lugares administras?')).toBeTruthy();
});

test('finishing stores the chosen places and services', async () => {
  const repository = new MockSetupRepository();
  await renderOnboarding([{ provide: SetupRepository, useValue: repository }]);
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar FinanzApp' }));

  await waitFor(() => expect(repository.saved).toBeDefined());
  expect(repository.saved?.places.map((place) => place.id)).toEqual([
    'mi-casa',
    'casa-familia',
    'apto-arriendo',
  ]);
  expect(repository.saved?.services.map((service) => service.id)).not.toContain('administracion');
});

test('the app shows the setup first, then the dashboard once it is done', async () => {
  await render(App, { providers: [provideCoreMocks()] });
  const user = userEvent.setup();

  await waitFor(() => expect(screen.getByText('¿Qué lugares administras?')).toBeTruthy());
  await user.press(screen.getByRole('button', { name: 'Continuar a Servicios' }));
  await user.press(screen.getByRole('button', { name: 'Comenzar a Usar FinanzApp' }));

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
});

test('the app skips the setup when it was already done', async () => {
  const done = new MockSetupRepository();
  await done.complete({ places: [], services: [] } as never);
  await render(App, {
    providers: [provideCoreMocks(), { provide: SetupRepository, useValue: done }],
  });

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  expect(screen.queryByText('¿Qué lugares administras?')).toBeNull();
});
