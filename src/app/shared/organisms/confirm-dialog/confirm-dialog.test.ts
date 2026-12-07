import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { ConfirmDialog } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';

const inputs = { title: 'Eliminar préstamo', message: '¿Eliminar el préstamo de Davivienda?' };

test('shows the title, the message and both actions when visible', async () => {
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true } });

  expect(screen.getByText('Eliminar préstamo')).toBeTruthy();
  expect(screen.getByText('¿Eliminar el préstamo de Davivienda?')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
});

test('draws nothing while hidden', async () => {
  await render(ConfirmDialog, { inputs });

  expect(screen.queryByText('Eliminar préstamo')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
});

test('emits confirmed and cancelled from its actions', async () => {
  const confirmed = vi.fn();
  const cancelled = vi.fn();
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true }, on: { confirmed, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Eliminar' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(confirmed).toHaveBeenCalledTimes(1);
  expect(cancelled).toHaveBeenCalledTimes(1);
});

test('cancels when pressing outside the card', async () => {
  const cancelled = vi.fn();
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true }, on: { cancelled } });

  await userEvent.setup().press(screen.getByLabelText('Cerrar'));

  expect(cancelled).toHaveBeenCalledTimes(1);
});

const typed = { ...inputs, visible: true, confirmationText: 'ewudget.db' };
const field = () => screen.getByLabelText('Escribe ewudget.db para confirmar');
const confirmButton = () => screen.getByRole('button', { name: 'Eliminar' });
const isDisabled = (node: { props: Record<string, unknown> }) =>
  (node.props['accessibilityState'] as { disabled?: boolean } | undefined)?.disabled === true;

test('keeps the action disabled until the exact text is typed', async () => {
  const confirmed = vi.fn();
  await render(ConfirmDialog, { inputs: typed, on: { confirmed } });
  const user = userEvent.setup();

  for (const wrong of ['ewudget', 'EWUDGET.DB']) {
    await user.clear(field());
    await user.type(field(), wrong);
    expect(isDisabled(confirmButton())).toBe(true);
    await user.press(confirmButton());
  }
  expect(confirmed).not.toHaveBeenCalled();

  await user.clear(field());
  await user.type(field(), '  ewudget.db ');
  expect(isDisabled(confirmButton())).toBe(false);
  await user.press(confirmButton());
  expect(confirmed).toHaveBeenCalledTimes(1);
});

test('asks for the text without capitalising or correcting it', async () => {
  await render(ConfirmDialog, { inputs: typed });

  expect(field().props['autoCapitalize']).toBe('none');
  expect(field().props['autoCorrect']).toBe(false);
});

test('the field is empty again when the dialog is reopened', async () => {
  const view = await render(ConfirmDialog, { inputs: typed });
  await userEvent.setup().type(field(), 'ewudget.db');
  expect(isDisabled(confirmButton())).toBe(false);

  await view.rerender({ inputs: { visible: false } });
  await view.rerender({ inputs: { visible: true } });

  expect(isDisabled(confirmButton())).toBe(true);
});

test('locks both buttons while busy', async () => {
  const confirmed = vi.fn();
  const cancelled = vi.fn();
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true, busy: true }, on: { confirmed, cancelled } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Eliminando…' }));
  await user.press(screen.getByRole('button', { name: 'Cancelar' }));
  await user.press(screen.getByLabelText('Cerrar'));

  expect(confirmed).not.toHaveBeenCalled();
  expect(cancelled).not.toHaveBeenCalled();
});

test('shows the error as an alert', async () => {
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true, error: 'No se pudo.' } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('No se pudo.')).toBeTruthy();
});

test('lists the details under the message', async () => {
  const details = [
    { label: 'Saldo pendiente', value: '$14.200.000' },
    { label: 'Pagos', value: '4' },
  ];
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true, details } });

  for (const { label, value } of details) {
    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.getByText(value)).toBeTruthy();
  }
});

test('without details it draws only the title, the message and the actions', async () => {
  await render(ConfirmDialog, { inputs: { ...inputs, visible: true } });

  expect(screen.getAllByText(/./).map((node) => node.children[0].props.text)).toEqual([
    'Eliminar préstamo',
    '¿Eliminar el préstamo de Davivienda?',
    'Eliminar',
    'Cancelar',
  ]);
});
