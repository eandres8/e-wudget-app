import { PlatformLocation } from '@angular/common';
import { NativeNavigation } from '@ng-native/router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { LoanDetailPage } from '@src/app/ui/loans/view/loan-detail-page/loan-detail.page.ts';

let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
});
afterEach(() => vi.useRealTimers());

const open = async (id: string) => {
  const view = await render(LoanDetailPage, {
    inputs: { id },
    providers: [
      provideCoreMocks(),
      { provide: NativeNavigation, useValue: { back, reset } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => '/prestamos' } },
    ] as never,
  });
  await waitFor(() => expect(screen.queryByText('Cargando préstamo…')).toBeNull());
  return view.componentRef.injector;
};

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));
/** The dialog's action shares its name with the card's: it is the last one drawn. */
const pressLast = (name: string) => {
  const buttons = screen.getAllByRole('button', { name });
  return userEvent.setup().press(buttons[buttons.length - 1]);
};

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
  expect(screen.getByRole('button', { name: 'Cerrar préstamo' })).toBeTruthy();
  expect(screen.getByText('4 cuotas')).toBeTruthy();
  expect(screen.getByText('Pagada el 05 Nov 2026')).toBeTruthy();
});

test('goes back from the header', async () => {
  await open('bancolombia');

  await press('Volver');

  expect(back).toHaveBeenCalledTimes(1);
});

test('pays the installment from the sheet, and cancelling changes nothing', async () => {
  await open('davivienda');

  await press('Pagar');
  await waitFor(() => expect(screen.getByText('Pagar Cuota')).toBeTruthy());
  expect(screen.getByLabelText('Saldo después del pago').props['text']).toBe('7.510.000');
  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Pagar Cuota')).toBeNull());
  expect(screen.getByText('3 cuotas')).toBeTruthy();

  await press('Pagar');
  await waitFor(() => expect(screen.getByText('Pagar Cuota')).toBeTruthy());
  await press('Confirmar pago');

  await waitFor(() => expect(screen.queryByText('Pagar Cuota')).toBeNull());
  expect(screen.getByText('4 cuotas')).toBeTruthy();
  expect(screen.getByText('Cuota #19')).toBeTruthy();
  expect(screen.getByText('$7.510.000')).toBeTruthy();
});

test('saves an edit from the card and shows it', async () => {
  await open('bancolombia');
  const user = userEvent.setup();

  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  const installment = screen.getByLabelText('Valor de la cuota mensual');
  await user.clear(installment);
  await user.type(installment, '700000');
  await user.press(screen.getByRole('button', { name: 'Guardar Cambios' }));

  await waitFor(() => expect(screen.queryByText('Editar Préstamo')).toBeNull());
  await waitFor(() => expect(screen.getAllByText('$700.000').length).toBeGreaterThan(0));
});

test('opens the edit sheet from the header and says what is missing', async () => {
  await open('bancolombia');
  const user = userEvent.setup();

  await press('Editar préstamo');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  await user.clear(screen.getByLabelText('Banco o entidad'));
  await user.press(screen.getByRole('button', { name: 'Guardar Cambios' }));

  await waitFor(() => expect(screen.getByText('Falta completar: banco')).toBeTruthy());
  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Editar Préstamo')).toBeNull());
});

test('asks before closing, and goes back on confirm', async () => {
  const injector = await open('bogota');

  await press('Cerrar préstamo');
  await waitFor(() => expect(screen.getByText('Pagos que se conservan')).toBeTruthy());
  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Pagos que se conservan')).toBeNull());
  expect(back).not.toHaveBeenCalled();

  await press('Cerrar préstamo');
  await waitFor(() => expect(screen.getByText('Pagos que se conservan')).toBeTruthy());
  await pressLast('Cerrar préstamo');

  await waitFor(() => expect(back).toHaveBeenCalledTimes(1));
  const closed = await injector.get(LoanService).loan('bogota');
  expect(closed.isOk && closed.data?.loan.isClosed).toBe(true);
});

test('a closed loan is read only', async () => {
  const injector = await open('bogota');

  await injector.get(LoanService).close('bogota');

  await waitFor(() => expect(screen.getByText('Cerrado')).toBeTruthy());
  expect(screen.getByText('2 cuotas')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
  for (const name of ['Editar', 'Editar préstamo', 'Pagar', 'Cerrar préstamo']) {
    expect(screen.queryByRole('button', { name })).toBeNull();
  }
});

test('asks before deleting, cancels without change and goes back on confirm', async () => {
  const injector = await open('davivienda');

  await press('Eliminar');
  await waitFor(() => expect(screen.getByText('Eliminar préstamo')).toBeTruthy());
  expect(screen.getByText('Pagos que se borrarán')).toBeTruthy();
  expect(screen.getByText('$1.020.000')).toBeTruthy();
  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Eliminar préstamo')).toBeNull());
  expect(back).not.toHaveBeenCalled();

  await press('Eliminar');
  await waitFor(() => expect(screen.getByText('Eliminar préstamo')).toBeTruthy());
  await pressLast('Eliminar');

  await waitFor(() => expect(back).toHaveBeenCalledTimes(1));
  const gone = await injector.get(LoanService).loan('davivienda');
  expect(gone.isOk && gone.data).toBeUndefined();
});

test('says the loan was not found and offers no loan actions', async () => {
  await open('no-existe');

  await waitFor(() => expect(screen.getByText('Préstamo no encontrado')).toBeTruthy());
  for (const name of ['Editar', 'Editar préstamo', 'Pagar', 'Eliminar', 'Cerrar préstamo']) {
    expect(screen.queryByRole('button', { name })).toBeNull();
  }

  await press('Volver a préstamos');
  expect(back).toHaveBeenCalledTimes(1);
});

const INVITATION = /completa el valor desembolsado y el plazo/;

test('shows the projection of the credit', async () => {
  await open('bancolombia');

  expect(screen.getByText('Proyección del crédito')).toBeTruthy();
  for (const figure of ['27', '1,09 %', '13,94 %', '$2.234.557', '$155.299', '$464.701']) {
    expect(screen.getByText(figure)).toBeTruthy();
  }
  expect(screen.getByText(/^Valores estimados/)).toBeTruthy();
});

test('recalculates the projection after paying', async () => {
  await open('bancolombia');

  await press('Pagar');
  await waitFor(() => expect(screen.getByText('Pagar Cuota')).toBeTruthy());
  await press('Confirmar pago');

  await waitFor(() => expect(screen.queryByText('27')).toBeNull());
  expect(screen.queryByText('$155.299')).toBeNull();
  expect(screen.getByText('1,09 %')).toBeTruthy();
});

test('invites to complete a loan without origin, and projects it once saved', async () => {
  await open('bogota');
  const user = userEvent.setup();
  expect(screen.getByText(INVITATION)).toBeTruthy();
  expect(screen.queryByText('Tasa mensual')).toBeNull();

  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  await user.type(screen.getByLabelText('Valor desembolsado inicial'), '3500000');
  await user.type(screen.getByLabelText('Plazo total en cuotas'), '30');
  await press('Guardar Cambios');

  await waitFor(() => expect(screen.getByText('Tasa mensual')).toBeTruthy());
  expect(screen.queryByText(INVITATION)).toBeNull();
});

test('saves an edit of a loan without origin leaving it so', async () => {
  await open('bogota');
  const user = userEvent.setup();

  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Préstamo')).toBeTruthy());
  const installment = screen.getByLabelText('Valor de la cuota mensual');
  await user.clear(installment);
  await user.type(installment, '170000');
  await press('Guardar Cambios');

  await waitFor(() => expect(screen.queryByText('Editar Préstamo')).toBeNull());
  await waitFor(() => expect(screen.getAllByText('$170.000').length).toBeGreaterThan(0));
  expect(screen.getByText(INVITATION)).toBeTruthy();
});

test.each(['bancolombia', 'bogota'])('a closed loan (%s) shows no projection nor invitation', async (id) => {
  const injector = await open(id);

  await injector.get(LoanService).close(id);

  await waitFor(() => expect(screen.getByText('Cerrado')).toBeTruthy());
  expect(screen.queryByText('Proyección del crédito')).toBeNull();
  expect(screen.queryByText(INVITATION)).toBeNull();
});
