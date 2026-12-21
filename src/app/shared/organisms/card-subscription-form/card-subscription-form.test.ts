import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CardSubscriptionForm } from '@src/app/shared/organisms/card-subscription-form/card-subscription-form.ts';

test('draws the fields in the order of the spec, with no month while monthly', async () => {
  await render(CardSubscriptionForm);

  const order = screen
    .getAllByText(/^(Servicio|Frecuencia|Valor|Día de cobro|Mes de cobro)$/)
    .map((node) => node.children[0].props.text);
  expect(order).toEqual(['Servicio', 'Frecuencia', 'Valor', 'Día de cobro']);
  expect(screen.getByRole('button', { name: 'Mensual', selected: true })).toBeTruthy();
});

test('a yearly subscription adds the month, after the day', async () => {
  await render(CardSubscriptionForm, { inputs: { frequency: 'yearly' } });

  const order = screen
    .getAllByText(/^(Servicio|Frecuencia|Valor|Día de cobro|Mes de cobro)$/)
    .map((node) => node.children[0].props.text);
  expect(order).toEqual(['Servicio', 'Frecuencia', 'Valor', 'Día de cobro', 'Mes de cobro']);
});

test('choosing the other frequency shows and hides the month', async () => {
  const frequencyChange = vi.fn();
  await render(CardSubscriptionForm, { on: { frequencyChange } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Anual' }));
  expect(frequencyChange).toHaveBeenLastCalledWith('yearly');
  expect(screen.getByLabelText('Mes de cobro')).toBeTruthy();

  await user.press(screen.getByRole('button', { name: 'Mensual' }));
  expect(frequencyChange).toHaveBeenLastCalledWith('monthly');
  expect(screen.queryByLabelText('Mes de cobro')).toBeNull();
});

test('binds the fields, with a number pad for the day and the month', async () => {
  const nameChange = vi.fn();
  const chargeDayChange = vi.fn();
  const chargeMonthChange = vi.fn();
  await render(CardSubscriptionForm, {
    inputs: { frequency: 'yearly' },
    on: { nameChange, chargeDayChange, chargeMonthChange },
  });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Servicio'), 'N');
  await user.type(screen.getByLabelText('Día de cobro'), '1');
  await user.type(screen.getByLabelText('Mes de cobro'), '3');

  expect(nameChange).toHaveBeenLastCalledWith('N');
  expect(chargeDayChange).toHaveBeenLastCalledWith('1');
  expect(chargeMonthChange).toHaveBeenLastCalledWith('3');
  expect(screen.getByLabelText('Día de cobro').props['keyboardType']).toBe('number-pad');
  expect(screen.getByLabelText('Mes de cobro').props['keyboardType']).toBe('number-pad');
});

test('shows the error as an alert', async () => {
  await render(CardSubscriptionForm, { inputs: { error: 'Falta completar: servicio' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('Falta completar: servicio')).toBeTruthy();
});

test('emits submitted and cancelled from its actions', async () => {
  const submitted = vi.fn();
  const cancelled = vi.fn();
  await render(CardSubscriptionForm, { on: { submitted, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Guardar Suscripción' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(submitted).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});
