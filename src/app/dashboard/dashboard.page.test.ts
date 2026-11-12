import { expect, test } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCore } from '../../core/core.providers.ts';
import { DashboardPage } from './dashboard.page.ts';

const renderDashboard = () => render(DashboardPage, { providers: [provideCore()] });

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
