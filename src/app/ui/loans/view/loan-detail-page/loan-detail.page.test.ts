import { PlatformLocation } from '@angular/common';
import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { LoanDetailPage } from '@src/app/ui/loans/view/loan-detail-page/loan-detail.page.ts';

let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;

beforeEach(() => {
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
});

const open = (id: string) =>
  render(LoanDetailPage, {
    inputs: { id },
    providers: [
      { provide: NativeNavigation, useValue: { back, reset } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => '/prestamos' } },
    ],
  });

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

test('shows the header, the card, the pending installment and the payments', async () => {
  await open('bancolombia');

  expect(screen.getByRole('header', { name: 'Detalle del Préstamo' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Volver' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Editar préstamo' })).toBeTruthy();
  expect(screen.getByText('Bancolombia')).toBeTruthy();
  expect(screen.getByText('Crédito de libre inversión')).toBeTruthy();
  expect(screen.getByText('Al día')).toBeTruthy();
  expect(screen.getByText('$14.200.000')).toBeTruthy();
  expect(screen.getByText('Cuota actual pendiente')).toBeTruthy();
  expect(screen.getByText('Cuota #13')).toBeTruthy();
  expect(screen.getByText('Vence: 05 Dic 2026')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Pagar' })).toBeTruthy();
  expect(screen.getByText('4 cuotas')).toBeTruthy();
  expect(screen.getByText('Pagada el 05 Nov 2026')).toBeTruthy();
});

test('goes back from the header', async () => {
  await open('bancolombia');

  await press('Volver');

  expect(back).toHaveBeenCalledTimes(1);
});

test('opens the payment sheet with the installment and closes it on confirm and on cancel', async () => {
  await open('davivienda');
  expect(screen.queryByText('Pagar Cuota')).toBeNull();

  await press('Pagar');
  await waitFor(() => expect(screen.getByText('Pagar Cuota')).toBeTruthy());
  expect(screen.getByRole('button', { name: 'Confirmar pago' })).toBeTruthy();

  await press('Confirmar pago');
  await waitFor(() => expect(screen.queryByText('Pagar Cuota')).toBeNull());
  expect(screen.getByText('3 cuotas')).toBeTruthy();
  expect(screen.getByText('Cuota #18')).toBeTruthy();

  await press('Pagar');
  await waitFor(() => expect(screen.getByText('Pagar Cuota')).toBeTruthy());
  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Pagar Cuota')).toBeNull());
});

test('opens the edit sheet preloaded from the card, saves and leaves the card as it was', async () => {
  await open('bancolombia');
  const user = userEvent.setup();

  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  expect(screen.getByText('Actualizar información')).toBeTruthy();
  await user.type(screen.getByLabelText('Valor de la cuota mensual'), '1');
  await user.press(screen.getByRole('button', { name: 'Guardar Cambios' }));

  await waitFor(() => expect(screen.queryByText('Editar Préstamo')).toBeNull());
  expect(screen.queryByText('$6.200.001')).toBeNull();
  expect(screen.getAllByText('$620.000').length).toBeGreaterThan(0);
});

test('opens the edit sheet from the header and says what is missing', async () => {
  await open('bancolombia');
  const user = userEvent.setup();

  await press('Editar préstamo');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  await user.clear(screen.getByLabelText('Banco o entidad'));
  await user.press(screen.getByRole('button', { name: 'Guardar Cambios' }));

  await waitFor(() => expect(screen.getByText('Falta completar: banco')).toBeTruthy());
  expect(screen.getByText('Editar Préstamo')).toBeTruthy();

  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Editar Préstamo')).toBeNull());
});

test('asks before deleting, cancels without change and goes back on confirm', async () => {
  await open('davivienda');
  const user = userEvent.setup();
  expect(screen.queryByText('Eliminar préstamo')).toBeNull();

  await user.press(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
  await waitFor(() => expect(screen.getByText('Eliminar préstamo')).toBeTruthy());
  expect(
    screen.getByText('¿Eliminar el préstamo de Davivienda? Esta acción no se puede deshacer.'),
  ).toBeTruthy();

  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Eliminar préstamo')).toBeNull());
  expect(back).not.toHaveBeenCalled();

  await user.press(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
  await waitFor(() => expect(screen.getByText('Eliminar préstamo')).toBeTruthy());
  const buttons = screen.getAllByRole('button', { name: 'Eliminar' });
  await user.press(buttons[buttons.length - 1]);

  await waitFor(() => expect(screen.queryByText('Eliminar préstamo')).toBeNull());
  expect(back).toHaveBeenCalledTimes(1);
});

test('says the loan was not found and offers no loan actions', async () => {
  await open('no-existe');

  expect(screen.getByText('Préstamo no encontrado')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Volver a préstamos' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Editar préstamo' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Pagar' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();

  await press('Volver a préstamos');
  expect(back).toHaveBeenCalledTimes(1);
});
