import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CreditCardForm } from '@src/app/shared/organisms/credit-card-form/credit-card-form.ts';

test('draws the seven fields in the order of the spec', async () => {
  await render(CreditCardForm);

  const order = screen
    .getAllByText(
      /^(Nombre de la tarjeta|Franquicia|Últimos 4 dígitos|Cupo total|Saldo actual|Día de corte|Día de pago)$/,
    )
    .map((node) => node.children[0].props.text);
  expect(order).toEqual([
    'Nombre de la tarjeta',
    'Franquicia',
    'Últimos 4 dígitos',
    'Cupo total',
    'Saldo actual',
    'Día de corte',
    'Día de pago',
  ]);
  expect(screen.getByText('Opcional. Si lo dejas vacío es $0')).toBeTruthy();
});

test('starts on Visa and offers the three networks', async () => {
  await render(CreditCardForm);

  expect(screen.getByRole('button', { name: 'Visa', selected: true })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mastercard', selected: false })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'American Express', selected: false })).toBeTruthy();
});

test('chooses another network', async () => {
  const networkChange = vi.fn();
  await render(CreditCardForm, { on: { networkChange } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'American Express' }));

  expect(networkChange).toHaveBeenLastCalledWith('amex');
  expect(screen.getByRole('button', { name: 'American Express', selected: true })).toBeTruthy();
});

test('binds the text fields, with a number pad for the digits and the days', async () => {
  const last4Change = vi.fn();
  const cutoffDayChange = vi.fn();
  const dueDayChange = vi.fn();
  await render(CreditCardForm, { on: { last4Change, cutoffDayChange, dueDayChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Últimos 4 dígitos'), '4');
  await user.type(screen.getByLabelText('Día de corte'), '1');
  await user.type(screen.getByLabelText('Día de pago'), '2');

  expect(last4Change).toHaveBeenLastCalledWith('4');
  expect(cutoffDayChange).toHaveBeenLastCalledWith('1');
  expect(dueDayChange).toHaveBeenLastCalledWith('2');
  for (const label of ['Últimos 4 dígitos', 'Día de corte', 'Día de pago']) {
    expect(screen.getByLabelText(label).props['keyboardType']).toBe('number-pad');
  }
});

test('binds the limit and the balance', async () => {
  const limitChange = vi.fn();
  const manualBalanceChange = vi.fn();
  await render(CreditCardForm, { on: { limitChange, manualBalanceChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Cupo total'), '5');
  await user.type(screen.getByLabelText('Saldo actual'), '7');

  expect(limitChange).toHaveBeenLastCalledWith('5');
  expect(manualBalanceChange).toHaveBeenLastCalledWith('7');
});

test('shows the error as an alert', async () => {
  await render(CreditCardForm, { inputs: { error: 'Falta completar: nombre' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('Falta completar: nombre')).toBeTruthy();
});

test('emits submitted and cancelled from its actions', async () => {
  const submitted = vi.fn();
  const cancelled = vi.fn();
  await render(CreditCardForm, { on: { submitted, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Guardar Tarjeta' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(submitted).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('while editing, the balance is the manual one with the total owed beneath it', async () => {
  await render(CreditCardForm, { inputs: { editing: true, usedTotal: '$3.280.000', submitLabel: 'Guardar Cambios' } });

  expect(screen.getByText('Saldo manual')).toBeTruthy();
  expect(screen.queryByText('Saldo actual')).toBeNull();
  expect(screen.getByText('Saldo utilizado total: $3.280.000')).toBeTruthy();
  expect(screen.getByText('Del 1 al 31. Cambiarlo recalcula las cuotas de tus compras')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Guardar Cambios' })).toBeTruthy();
});

test('registering shows no total line', async () => {
  await render(CreditCardForm);

  expect(screen.queryByText(/Saldo utilizado total/)).toBeNull();
});
