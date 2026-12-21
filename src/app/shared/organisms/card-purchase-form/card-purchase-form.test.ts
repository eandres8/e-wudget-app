import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CardPurchaseForm } from '@src/app/shared/organisms/card-purchase-form/card-purchase-form.ts';

test('draws the three fields in the order of the spec', async () => {
  await render(CardPurchaseForm);

  const order = screen
    .getAllByText(/^(Comercio o descripción|Cuotas|Valor total)$/)
    .map((node) => node.children[0].props.text);
  expect(order).toEqual(['Comercio o descripción', 'Cuotas', 'Valor total']);
});

test('binds the fields, with a number pad for the installments', async () => {
  const descriptionChange = vi.fn();
  const installmentsChange = vi.fn();
  const totalChange = vi.fn();
  await render(CardPurchaseForm, { on: { descriptionChange, installmentsChange, totalChange } });
  const user = userEvent.setup();

  await user.type(screen.getByLabelText('Comercio o descripción'), 'T');
  await user.type(screen.getByLabelText('Cuotas'), '6');
  await user.type(screen.getByLabelText('Valor total'), '9');

  expect(descriptionChange).toHaveBeenLastCalledWith('T');
  expect(installmentsChange).toHaveBeenLastCalledWith('6');
  expect(totalChange).toHaveBeenLastCalledWith('9');
  expect(screen.getByLabelText('Cuotas').props['keyboardType']).toBe('number-pad');
});

test('shows the error as an alert', async () => {
  await render(CardPurchaseForm, { inputs: { error: 'Falta completar: cuotas' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('Falta completar: cuotas')).toBeTruthy();
});

test('emits submitted and cancelled from its actions', async () => {
  const submitted = vi.fn();
  const cancelled = vi.fn();
  await render(CardPurchaseForm, { on: { submitted, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Guardar Compra' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(submitted).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('takes the label of the main action from outside', async () => {
  await render(CardPurchaseForm, { inputs: { submitLabel: 'Guardar Cambios' } });

  expect(screen.getByRole('button', { name: 'Guardar Cambios' })).toBeTruthy();
});
