import { expect, test } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { DashboardPage } from '@src/app/ui/dashboard/view/dashboard-page/dashboard.page.ts';

const renderDashboard = () => render(DashboardPage, { providers: [provideCoreMocks()] });

test('greets the user and shows the consolidated balance', async () => {
  await renderDashboard();

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  expect(screen.getByText('$4,850,200')).toBeTruthy();
  expect(screen.getByText('+$6,200,000')).toBeTruthy();
  expect(screen.getByText('-$1,349,800')).toBeTruthy();
});

test('lists the recent movements', async () => {
  await renderDashboard();

  await waitFor(() => expect(screen.getByText('Pago Arriendo')).toBeTruthy());
  expect(screen.getByText('-$850,000')).toBeTruthy();
  expect(screen.getByText('+$3,100,000')).toBeTruthy();
  expect(screen.getByText('Cobro Canon Arriendo')).toBeTruthy();
});

test('hides and reveals the balance', async () => {
  await renderDashboard();
  await waitFor(() => expect(screen.getByText('$4,850,200')).toBeTruthy());
  const toggle = screen.getByRole('button', { name: 'Ocultar o ver saldo' });

  await userEvent.setup().press(toggle);
  expect(screen.queryByText('$4,850,200')).toBeNull();

  await userEvent.setup().press(toggle);
  expect(screen.getByText('$4,850,200')).toBeTruthy();
});

test('registers an expense from the bottom sheet', async () => {
  await renderDashboard();
  await waitFor(() => expect(screen.getByText('$4,850,200')).toBeTruthy());
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Registrar' }));
  await waitFor(() => expect(screen.getByText('Nuevo egreso')).toBeTruthy());

  await user.press(screen.getByRole('radio', { name: 'Vivienda' }));
  await user.type(screen.getByLabelText('Concepto'), 'Arriendo noviembre');
  await user.type(screen.getByLabelText('Monto'), '1200000');
  await user.press(screen.getByRole('button', { name: 'Registrar movimiento' }));

  await waitFor(() => expect(screen.getByText('Arriendo noviembre')).toBeTruthy());
  expect(screen.getByText('-$1,200,000')).toBeTruthy();
  expect(screen.getByText('$3,650,200')).toBeTruthy();
});

test('shows why a movement cannot be registered yet', async () => {
  await renderDashboard();
  await waitFor(() => expect(screen.getByText('$4,850,200')).toBeTruthy());
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Registrar' }));
  await user.press(screen.getByRole('button', { name: 'Registrar movimiento' }));

  await waitFor(() => expect(screen.getByText('Ingresa el monto')).toBeTruthy());
});
