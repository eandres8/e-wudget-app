import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { WelcomeStep } from '@src/app/shared/organisms/welcome-step/welcome-step.ts';

test('renders the welcome message and both fields', async () => {
  await render(WelcomeStep);

  expect(screen.getByText('¡Bienvenido a E-Wudget!')).toBeTruthy();
  expect(screen.getByLabelText('¿Cómo te llamas?')).toBeTruthy();
  expect(screen.getByLabelText('Nombre de la base de datos')).toBeTruthy();
});

test('emits what is typed in each field', async () => {
  const userNameChange = vi.fn();
  const databaseAliasChange = vi.fn();
  await render(WelcomeStep, { on: { userNameChange, databaseAliasChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('¿Cómo te llamas?'), 'Ana');
  await user.type(screen.getByLabelText('Nombre de la base de datos'), 'Mi Casa');

  expect(userNameChange).toHaveBeenLastCalledWith('Ana');
  expect(databaseAliasChange).toHaveBeenLastCalledWith('Mi Casa');
});
