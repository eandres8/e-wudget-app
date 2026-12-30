import { Component, signal } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { DashboardPage } from '@src/app/ui/dashboard/view/dashboard-page/dashboard.page.ts';

@Component({
  selector: 'dashboard-host',
  imports: [DashboardPage],
  template: `@if (shown()) {<dashboard-page />}`,
})
class Host {
  readonly shown = signal(true);
}

const push = vi.fn(() => Promise.resolve(true));
const providers = [provideCoreMocks(), { provide: NativeNavigation, useValue: { push } }] as never;

// The mock ledger holds five movements in November 2026 and two in October.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
});
afterEach(() => vi.useRealTimers());

const renderDashboard = async () => {
  const view = await render(DashboardPage, { providers });
  await waitFor(() => expect(screen.getByText('Pago Arriendo')).toBeTruthy());
  return view;
};

const press = (name: string, role: 'button' | 'checkbox' = 'button') =>
  userEvent.setup().press(screen.getByRole(role, { name }));

test('greets the user and shows the net of the current month', async () => {
  await renderDashboard();

  await waitFor(() => expect(screen.getByText('Andrés Gómez')).toBeTruthy());
  expect(screen.getByText('Balance de Noviembre')).toBeTruthy();
  expect(screen.getByText('$3.467.600')).toBeTruthy();
  expect(screen.getByText('+$4.550.000')).toBeTruthy();
  expect(screen.getByText('-$1.082.400')).toBeTruthy();
});

test('lists every movement of the month with its count, newest first', async () => {
  await renderDashboard();

  expect(screen.getByText('Cobro Canon Arriendo')).toBeTruthy();
  expect(screen.getByText('-$850.000')).toBeTruthy();
  expect(screen.getByText('+$3.100.000')).toBeTruthy();
  expect(screen.getByText('5')).toBeTruthy();
  expect(screen.queryByText('Compra de Mercado')).toBeNull();
});

test('offers only Registrar and Filtros, and keeps the bottom nav out of it', async () => {
  await renderDashboard();

  expect(screen.getByRole('button', { name: 'Registrar' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Filtros' })).toBeTruthy();
  expect(screen.queryByText('Servicios')).toBeNull();
  expect(screen.queryByText('Análisis')).toBeNull();
});

test('hides and reveals the figures', async () => {
  await renderDashboard();
  const toggle = screen.getByRole('button', { name: 'Ocultar o ver saldo' });

  await userEvent.setup().press(toggle);
  expect(screen.queryByText('$3.467.600')).toBeNull();
  expect(screen.queryByText('+$4.550.000')).toBeNull();

  await userEvent.setup().press(toggle);
  expect(screen.getByText('$3.467.600')).toBeTruthy();
});

test('goes back a month, with its own card and list', async () => {
  await renderDashboard();

  await press('Mes anterior');
  await waitFor(() => expect(screen.getByText('Compra de Mercado')).toBeTruthy());

  expect(screen.getByText('Balance de Octubre')).toBeTruthy();
  expect(screen.getByText('$2.480.000')).toBeTruthy();
  expect(screen.queryByText('Pago Arriendo')).toBeNull();
});

test('stops at the current month and at the month of the first movement', async () => {
  await renderDashboard();
  const state = (name: string) => screen.getByRole('button', { name }).props.accessibilityState;

  expect(state('Mes siguiente')).toMatchObject({ disabled: true });
  await waitFor(() => expect(state('Mes anterior')).toMatchObject({ disabled: false }));

  await press('Mes anterior');
  await waitFor(() => expect(state('Mes anterior')).toMatchObject({ disabled: true }));
  expect(state('Mes siguiente')).toMatchObject({ disabled: false });
});

test('picks a month from the panel and returns to the current one', async () => {
  await renderDashboard();

  await press('Noviembre 2026');
  await press('Oct');
  await waitFor(() => expect(screen.getByText('Compra de Mercado')).toBeTruthy());
  expect(screen.queryByText('Ir al mes actual')).toBeNull();

  await press('Octubre 2026');
  await press('Ir al mes actual');
  await waitFor(() => expect(screen.getByText('Pago Arriendo')).toBeTruthy());
});

test('applies the filters only on "Aplicar filtros"', async () => {
  await renderDashboard();

  await press('Filtros');
  await waitFor(() => expect(screen.getByText('Tipo de movimiento')).toBeTruthy());
  await press('Egresos');
  expect(screen.getByText('Cobro Canon Arriendo')).toBeTruthy();
  expect(screen.getByText('$3.467.600')).toBeTruthy();

  await press('Aplicar filtros');
  await waitFor(() => expect(screen.queryByText('Cobro Canon Arriendo')).toBeNull());
  expect(screen.getByText('3')).toBeTruthy();
  expect(screen.getByLabelText('Filtros activos')).toBeTruthy();
  // Only expenses are left: the net and the expenses are the same negative figure.
  expect(screen.getAllByText('-$1.082.400')).toHaveLength(2);
  expect(screen.getByText('+$0')).toBeTruthy();
});

test('closing the sheet discards what was chosen', async () => {
  await renderDashboard();

  await press('Filtros');
  await waitFor(() => expect(screen.getByText('Tipo de movimiento')).toBeTruthy());
  await press('Egresos');
  await press('Cancelar y cerrar');
  await waitFor(() => expect(screen.queryByText('Tipo de movimiento')).toBeNull());

  expect(screen.getByText('Cobro Canon Arriendo')).toBeTruthy();
  expect(screen.queryByLabelText('Filtros activos')).toBeNull();

  await press('Filtros');
  expect(screen.getByRole('button', { name: 'Todos' }).props.accessibilityState).toMatchObject({ selected: true });
});

test('combines a kind and a tag, and clears them from the list', async () => {
  await renderDashboard();

  await press('Filtros');
  await waitFor(() => expect(screen.getByText('Tipo de movimiento')).toBeTruthy());
  await press('Ingresos');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Mi Casa' })).toBeTruthy());
  await press('Mi Casa');
  await press('Aplicar filtros');

  await waitFor(() => expect(screen.getByText('Sin movimientos en este período')).toBeTruthy());
  expect(screen.getByLabelText('Filtros activos')).toBeTruthy();

  await press('Limpiar filtros');
  await waitFor(() => expect(screen.getByText('Pago Arriendo')).toBeTruthy());
  expect(screen.queryByLabelText('Filtros activos')).toBeNull();
  expect(screen.queryByText('Limpiar filtros')).toBeNull();
});

test('keeps the filters when it changes month', async () => {
  await renderDashboard();

  await press('Filtros');
  await waitFor(() => expect(screen.getByText('Tipo de movimiento')).toBeTruthy());
  await press('Ingresos');
  await press('Aplicar filtros');
  await waitFor(() => expect(screen.queryByText('Pago Arriendo')).toBeNull());

  await press('Mes anterior');
  await waitFor(() => expect(screen.getByText('Abono Nómina Mensual')).toBeTruthy());
  expect(screen.queryByText('Compra de Mercado')).toBeNull();
  expect(screen.getByLabelText('Filtros activos')).toBeTruthy();
});

test('registers an expense, returns to the current month and keeps the filters', async () => {
  await renderDashboard();
  const user = userEvent.setup();

  await press('Mes anterior');
  await waitFor(() => expect(screen.getByText('Compra de Mercado')).toBeTruthy());

  await user.press(screen.getByRole('button', { name: 'Registrar' }));
  await waitFor(() => expect(screen.getByText('Nuevo Movimiento')).toBeTruthy());
  await user.press(screen.getByRole('button', { name: 'Vivienda' }));
  await user.type(screen.getByLabelText('Concepto'), 'Arriendo noviembre');
  await user.type(screen.getByLabelText('Monto'), '1200000');
  await user.press(screen.getByRole('button', { name: 'Guardar Movimiento' }));

  await waitFor(() => expect(screen.getByText('Arriendo noviembre')).toBeTruthy());
  expect(screen.getByText('Balance de Noviembre')).toBeTruthy();
  expect(screen.getByText('-$1.200.000')).toBeTruthy();
  expect(screen.getByText('$2.267.600')).toBeTruthy();
});

test('shows why a movement cannot be registered yet', async () => {
  await renderDashboard();
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Registrar' }));
  await user.press(screen.getByRole('button', { name: 'Guardar Movimiento' }));

  await waitFor(() => expect(screen.getByText('Ingresa el monto')).toBeTruthy());
});

test('keeps the month and the filter when the page is destroyed and created again', async () => {
  const view = await render(Host, { providers });
  await waitFor(() => expect(screen.getByText('Pago Arriendo')).toBeTruthy());
  await press('Mes anterior');
  await waitFor(() => expect(screen.getByText('Compra de Mercado')).toBeTruthy());
  await press('Filtros');
  await waitFor(() => expect(screen.getByText('Tipo de movimiento')).toBeTruthy());
  await press('Egresos');
  await press('Aplicar filtros');
  await waitFor(() => expect(screen.queryByText('Abono Nómina Mensual')).toBeNull());

  view.instance.shown.set(false);
  await view.detectChanges();
  expect(screen.queryByText('Compra de Mercado')).toBeNull();
  view.instance.shown.set(true);
  await view.detectChanges();

  await waitFor(() => expect(screen.getByText('Compra de Mercado')).toBeTruthy());
  expect(screen.getByText('Balance de Octubre')).toBeTruthy();
  expect(screen.queryByText('Abono Nómina Mensual')).toBeNull();
  expect(screen.getByLabelText('Filtros activos')).toBeTruthy();
});

test('the new movement form offers neither the system tags nor the loan category', async () => {
  await renderDashboard();

  await press('Registrar');
  await waitFor(() => expect(screen.getByText('Nuevo Movimiento')).toBeTruthy());

  expect(screen.queryByText('Préstamos')).toBeNull();
  expect(screen.queryByText('Cuota')).toBeNull();
  expect(screen.queryByText('Tarjeta de Crédito')).toBeNull();
  expect(screen.getByRole('button', { name: 'Mi Casa' })).toBeTruthy();
});

test('registers a movement without tags and reopens the form with none marked', async () => {
  await renderDashboard();
  const user = userEvent.setup();

  await press('Registrar');
  await waitFor(() => expect(screen.getByText('Nuevo Movimiento')).toBeTruthy());
  await user.press(screen.getByRole('button', { name: 'Vivienda' }));
  await user.type(screen.getByLabelText('Concepto'), 'Sin etiqueta');
  await user.type(screen.getByLabelText('Monto'), '1000');
  await user.press(screen.getByRole('button', { name: 'Guardar Movimiento' }));
  await waitFor(() => expect(screen.getByText('Sin etiqueta')).toBeTruthy());

  await press('Registrar');
  await waitFor(() => expect(screen.getByText('Nuevo Movimiento')).toBeTruthy());
  expect(screen.getByRole('button', { name: 'Mi Casa' }).props['accessibilityState']).toMatchObject({ selected: false });
});

test('filters by several tags at once and lists a movement with any of them', async () => {
  await renderDashboard();

  await press('Filtros');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Mi Casa' })).toBeTruthy());
  await press('Mi Casa');
  await press('Familia');
  await press('Aplicar filtros');

  await waitFor(() => expect(screen.queryByText('Abono Nómina Quincenal')).toBeNull());
  expect(screen.getByText('Pago Arriendo')).toBeTruthy();
  expect(screen.getByText('Factura de Energía (Luz)')).toBeTruthy();
  expect(screen.getByText('Cobro Canon Arriendo')).toBeTruthy();
  expect(screen.queryByText('Internet y Telefonía')).toBeNull();
  expect(screen.getByLabelText('Filtros activos')).toBeTruthy();
});

test('the bell opens the notifications', async () => {
  await renderDashboard();

  await press('Notificaciones');

  expect(push).toHaveBeenCalledWith(['/notificaciones']);
});

test('registers an expense that pays a service and names it in the list', async () => {
  await renderDashboard();
  const user = userEvent.setup();

  await press('Registrar');
  await waitFor(() => expect(screen.getByText('Servicio (opcional)')).toBeTruthy());
  await press('Servicios');
  expect(screen.getByText('Elige el servicio para estimar su próximo pago')).toBeTruthy();
  await press('Agua');
  expect(screen.queryByText('Elige el servicio para estimar su próximo pago')).toBeNull();
  await user.type(screen.getByLabelText('Concepto'), 'Recibo noviembre');
  await user.type(screen.getByLabelText('Monto'), '180000');
  await press('Guardar Movimiento');

  await waitFor(() => expect(screen.getByText('Recibo noviembre')).toBeTruthy());
  expect(screen.getByText('Agua')).toBeTruthy();
});

test('changing to an income hides the services and forgets the one chosen', async () => {
  await renderDashboard();

  await press('Registrar');
  await waitFor(() => expect(screen.getByText('Servicio (opcional)')).toBeTruthy());
  await press('Agua');
  await press('Ingreso');
  expect(screen.queryByText('Servicio (opcional)')).toBeNull();

  await press('Egreso / Gasto');
  expect(screen.getByRole('button', { name: 'Agua' }).props['accessibilityState']).toMatchObject({ selected: false });
});

test('the bell has its dot only while something is unread', async () => {
  const { injector } = (await renderDashboard()).componentRef;
  await waitFor(() => expect(screen.getByLabelText('Sin leer')).toBeTruthy());

  const notifications = injector.get(NotificationService);
  await notifications.markRead('cutoff-nu');
  expect(screen.getByLabelText('Sin leer')).toBeTruthy();
  await notifications.markRead('due-luz');

  await waitFor(() => expect(screen.queryByLabelText('Sin leer')).toBeNull());
});
