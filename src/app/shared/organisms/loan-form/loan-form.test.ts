import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { LoanForm } from '@src/app/shared/organisms/loan-form/loan-form.ts';

test('draws the four fields in order, the label marked as optional', async () => {
  await render(LoanForm);

  const order = screen
    .getAllByText(/^(Banco o entidad|Label|Valor pendiente|Valor de la cuota mensual)$/)
    .map((node) => node.children[0].props.text);
  expect(order).toEqual(['Banco o entidad', 'Label', 'Valor pendiente', 'Valor de la cuota mensual']);
  expect(screen.getByText('Opcional. Ej. Crédito vehículo')).toBeTruthy();
});

test('shows the error as an alert', async () => {
  await render(LoanForm, { inputs: { error: 'Falta el banco' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('Falta el banco')).toBeTruthy();
});

test('shows no alert without an error', async () => {
  await render(LoanForm);

  expect(screen.queryByRole('alert')).toBeNull();
});

test('emits submitted and cancelled from its buttons', async () => {
  const submitted = vi.fn();
  const cancelled = vi.fn();
  await render(LoanForm, { on: { submitted, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Guardar Préstamo' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(submitted).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('names the main action after `submitLabel`', async () => {
  await render(LoanForm, { inputs: { submitLabel: 'Guardar Cambios' } });

  expect(screen.getByRole('button', { name: 'Guardar Cambios' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Guardar Préstamo' })).toBeNull();
});
