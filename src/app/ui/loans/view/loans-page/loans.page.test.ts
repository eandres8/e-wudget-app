import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { render as renderPage, screen, userEvent, waitFor } from '@ng-native/testing';
import { LoansPage } from '@src/app/ui/loans/view/loans-page/loans.page.ts';

let push: ReturnType<typeof vi.fn>;

beforeEach(() => {
  push = vi.fn(() => Promise.resolve(true));
});

const render = (component: typeof LoansPage) =>
  renderPage(component, { providers: [{ provide: NativeNavigation, useValue: { push } }] });

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

test('shows the header, the summary and the three loans', async () => {
  await render(LoansPage);

  expect(screen.getByRole('header', { name: 'Mis Préstamos' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.getByText('$24.650.000')).toBeTruthy();
  expect(screen.getByText('$1.120.000')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
  expect(screen.getByText('Bancolombia')).toBeTruthy();
  expect(screen.getByText('Crédito vehículo')).toBeTruthy();
  expect(screen.getByText('Banco de Bogotá')).toBeTruthy();
});

test('tells the three states apart by their word', async () => {
  await render(LoansPage);

  expect(screen.getByText('Al día')).toBeTruthy();
  expect(screen.getByText('Pendiente')).toBeTruthy();
  expect(screen.getByText('En mora')).toBeTruthy();
});

test('opens the sheet from "Nuevo" and closes it with "Cancelar"', async () => {
  await render(LoansPage);
  expect(screen.queryByText('Nuevo Préstamo')).toBeNull();

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  expect(screen.getByText('Label')).toBeTruthy();

  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Nuevo Préstamo')).toBeNull());
  expect(screen.getByText('$24.650.000')).toBeTruthy();
});

test('opens the sheet from the banner at the foot', async () => {
  await render(LoansPage);

  await press('Registrar nuevo préstamo');

  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
});

test('says what is missing and keeps the sheet open', async () => {
  await render(LoansPage);

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  await press('Guardar Préstamo');

  await waitFor(() =>
    expect(screen.getByText('Falta completar: banco, valor pendiente, cuota mensual')).toBeTruthy(),
  );
  expect(screen.getByText('Nuevo Préstamo')).toBeTruthy();
});

test('saving a valid loan closes the sheet and leaves the list as it was', async () => {
  await render(LoansPage);
  const user = userEvent.setup();

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  await user.type(screen.getByLabelText('Banco o entidad'), 'BBVA');
  await user.type(screen.getByLabelText('Valor pendiente'), '5000000');
  await user.type(screen.getByLabelText('Valor de la cuota mensual'), '250000');
  await user.press(screen.getByRole('button', { name: 'Guardar Préstamo' }));

  await waitFor(() => expect(screen.queryByText('Nuevo Préstamo')).toBeNull());
  expect(screen.queryByText('BBVA')).toBeNull();
  expect(screen.getByText('$24.650.000')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
});

test('pressing a card opens the detail of that loan', async () => {
  await render(LoansPage);

  await press('Davivienda');

  expect(push).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith(['/loan', 'davivienda']);
});
