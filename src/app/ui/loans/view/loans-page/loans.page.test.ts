import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MockLoanRepository } from '@src/app/core/repositories/loan/mock-loan.repository.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { LoansPage } from '@src/app/ui/loans/view/loans-page/loans.page.ts';

let push: ReturnType<typeof vi.fn>;

beforeEach(() => {
  push = vi.fn(() => Promise.resolve(true));
});

const renderPage = async (providers: unknown[] = []) => {
  const view = await render(LoansPage, {
    providers: [provideCoreMocks(), { provide: NativeNavigation, useValue: { push } }, ...providers] as never,
  });
  return view.componentRef.injector;
};

const renderLoans = async () => {
  const injector = await renderPage();
  await waitFor(() => expect(screen.getByText('Bancolombia')).toBeTruthy());
  return injector;
};

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));

test('shows the header, the summary and the three loans with their state', async () => {
  await renderLoans();

  expect(screen.getByRole('header', { name: 'Mis Préstamos' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.getByText('$24.650.000')).toBeTruthy();
  expect(screen.getByText('$1.120.000')).toBeTruthy();
  expect(screen.getByText('3 activos')).toBeTruthy();
  expect(screen.getByText('Crédito vehículo')).toBeTruthy();
  expect(screen.getByText('Banco de Bogotá')).toBeTruthy();
  expect(screen.getByText('Al día')).toBeTruthy();
  expect(screen.getByText('Pendiente')).toBeTruthy();
  expect(screen.getByText('En mora')).toBeTruthy();
});

test('opens the sheet from "Nuevo" and closes it with "Cancelar"', async () => {
  await renderLoans();
  expect(screen.queryByText('Nuevo Préstamo')).toBeNull();

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  expect(screen.getByText('Label')).toBeTruthy();

  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Nuevo Préstamo')).toBeNull());
  expect(screen.getByText('$24.650.000')).toBeTruthy();
});

test('opens the sheet from the banner at the foot', async () => {
  await renderLoans();

  await press('Registrar nuevo préstamo');

  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
});

test('says what is missing and keeps the sheet open', async () => {
  await renderLoans();

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  await press('Guardar Préstamo');

  await waitFor(() =>
    expect(
      screen.getByText(
        'Falta completar: banco, valor desembolsado, plazo, valor pendiente, cuota mensual, día de pago',
      ),
    ).toBeTruthy(),
  );
  expect(screen.getByText('Nuevo Préstamo')).toBeTruthy();
});

test('saving a valid loan closes the sheet and adds it to the list and the totals', async () => {
  await renderLoans();
  const user = userEvent.setup();

  await press('Nuevo');
  await waitFor(() => expect(screen.getByText('Nuevo Préstamo')).toBeTruthy());
  await user.type(screen.getByLabelText('Banco o entidad'), 'BBVA');
  await user.type(screen.getByLabelText('Valor desembolsado inicial'), '6000000');
  await user.type(screen.getByLabelText('Plazo total en cuotas'), '36');
  await user.type(screen.getByLabelText('Valor pendiente'), '5000000');
  await user.type(screen.getByLabelText('Valor de la cuota mensual'), '250000');
  await user.type(screen.getByLabelText('Día de pago'), '10');
  await user.press(screen.getByRole('button', { name: 'Guardar Préstamo' }));

  await waitFor(() => expect(screen.getByText('BBVA')).toBeTruthy());
  expect(screen.queryByText('Nuevo Préstamo')).toBeNull();
  expect(screen.getByText('$29.650.000')).toBeTruthy();
  expect(screen.getByText('4 activos')).toBeTruthy();
});

test('moves a closed loan to "Cerrados" without leaving the view', async () => {
  const injector = await renderLoans();
  expect(screen.queryByText('Cerrados')).toBeNull();

  await injector.get(LoanService).close('davivienda');

  await waitFor(() => expect(screen.getByText('Cerrados')).toBeTruthy());
  expect(screen.getByText('Cerrado')).toBeTruthy();
  expect(screen.getByText('2 activos')).toBeTruthy();
});

test('says it could not read the loans, in place of the list', async () => {
  class Broken extends MockLoanRepository {
    override async all() {
      return Result.fail(new Error('locked'));
    }
  }

  await renderPage([{ provide: LoanRepository, useClass: Broken }]);

  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(screen.getByText('No se pudieron cargar tus préstamos.')).toBeTruthy();
  expect(screen.queryByText('Préstamos a mi nombre')).toBeNull();
});

test('pressing a card opens the detail of that loan', async () => {
  await renderLoans();

  await press('Davivienda');

  expect(push).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith(['/loan', 'davivienda']);
});

test('the bell opens the notifications', async () => {
  await renderLoans();

  await press('Notificaciones');

  expect(push).toHaveBeenCalledWith(['/notificaciones']);
});

test('the bell has its dot only while something is unread', async () => {
  const injector = await renderLoans();
  await waitFor(() => expect(screen.getByLabelText('Sin leer')).toBeTruthy());

  const notifications = injector.get(NotificationService);
  await notifications.markRead('cutoff-nu');
  expect(screen.getByLabelText('Sin leer')).toBeTruthy();
  await notifications.markRead('due-luz');

  await waitFor(() => expect(screen.queryByLabelText('Sin leer')).toBeNull());
});
