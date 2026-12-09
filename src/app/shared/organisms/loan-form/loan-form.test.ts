import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { LoanForm } from '@src/app/shared/organisms/loan-form/loan-form.ts';

test('draws the eight fields in order, marking the optional ones', async () => {
  await render(LoanForm);

  const order = screen
    .getAllByText(
      /^(Banco o entidad|Label|Valor desembolsado inicial|Plazo total en cuotas|Valor pendiente|Valor de la cuota mensual|Día de pago|Próxima cuota número)$/,
    )
    .map((node) => node.children[0].props.text);
  expect(order).toEqual([
    'Banco o entidad',
    'Label',
    'Valor desembolsado inicial',
    'Plazo total en cuotas',
    'Valor pendiente',
    'Valor de la cuota mensual',
    'Día de pago',
    'Próxima cuota número',
  ]);
  expect(screen.getByText('Opcional. Ej. Crédito vehículo')).toBeTruthy();
  expect(screen.getByText('Opcional. Si la dejas vacía es la 1')).toBeTruthy();
});

test('binds the day and the next installment, with a number pad', async () => {
  const dueDayChange = vi.fn();
  const nextInstallmentChange = vi.fn();
  await render(LoanForm, { on: { dueDayChange, nextInstallmentChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Día de pago'), '5');
  await user.type(screen.getByLabelText('Próxima cuota número'), '7');

  expect(dueDayChange).toHaveBeenLastCalledWith('5');
  expect(nextInstallmentChange).toHaveBeenLastCalledWith('7');
  expect(screen.getByLabelText('Día de pago').props['keyboardType']).toBe('number-pad');
});

test('binds the disbursed value and the term', async () => {
  const principalChange = vi.fn();
  const termChange = vi.fn();
  await render(LoanForm, { on: { principalChange, termChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Valor desembolsado inicial'), '5');
  await user.type(screen.getByLabelText('Plazo total en cuotas'), '8');

  expect(principalChange).toHaveBeenLastCalledWith('5');
  expect(termChange).toHaveBeenLastCalledWith('8');
  expect(screen.getByLabelText('Plazo total en cuotas').props['keyboardType']).toBe('number-pad');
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
