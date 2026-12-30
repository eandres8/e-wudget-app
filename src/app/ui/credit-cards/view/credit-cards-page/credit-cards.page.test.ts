import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CreditCardsPage } from '@src/app/ui/credit-cards/view/credit-cards-page/credit-cards.page.ts';

let push: ReturnType<typeof vi.fn>;

beforeEach(() => {
  push = vi.fn(() => Promise.resolve(true));
});

const renderPage = async (providers: unknown[] = []) => {
  const view = await render(CreditCardsPage, {
    providers: [provideCoreMocks(), { provide: NativeNavigation, useValue: { push } }, ...providers] as never,
  });
  return view.componentRef.injector;
};

const renderCards = async () => {
  const injector = await renderPage();
  await waitFor(() => expect(screen.getByText('Bancolombia Black')).toBeTruthy());
  return injector;
};

const press = (name: string) => userEvent.setup().press(screen.getByRole('button', { name }));


test('shows the header, with no selector, back button or "+"', async () => {
  await renderCards();

  expect(screen.getByRole('header', { name: 'Mis Tarjetas' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.queryByText('Servicios')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Agregar' })).toBeNull();
});

test('shows the summary and the three cards', async () => {
  await renderCards();

  expect(screen.getByText('$4.290.000')).toBeTruthy();
  expect(screen.getByText('3 tarjetas')).toBeTruthy();
  expect(screen.getByText('$13.710.000')).toBeTruthy();
  expect(screen.getByText('$18.000.000')).toBeTruthy();
  expect(screen.getByText('Visa •••• 4821')).toBeTruthy();
  expect(screen.getByText('Mastercard •••• 0042')).toBeTruthy();
  expect(screen.getByText('Amex •••• 1007')).toBeTruthy();
  expect(screen.getByText('Corte 15 · Pago 02')).toBeTruthy();
});

test('opens the sheet from "Nueva" and closes it with "Cancelar"', async () => {
  await renderCards();
  expect(screen.queryByText('Agregar Tarjeta')).toBeNull();

  await press('Nueva');
  await waitFor(() => expect(screen.getByText('Agregar Tarjeta')).toBeTruthy());

  await press('Cancelar');
  await waitFor(() => expect(screen.queryByText('Agregar Tarjeta')).toBeNull());
  expect(screen.getByText('3 tarjetas')).toBeTruthy();
});

test('opens the same sheet from the dashed button at the foot', async () => {
  await renderCards();

  await press('Agregar tarjeta de crédito');

  await waitFor(() => expect(screen.getByText('Agregar Tarjeta')).toBeTruthy());
});

test('names what is missing and keeps the sheet open', async () => {
  await renderCards();
  await press('Nueva');
  await waitFor(() => expect(screen.getByText('Agregar Tarjeta')).toBeTruthy());

  await press('Guardar Tarjeta');

  await waitFor(() =>
    expect(
      screen.getByText('Falta completar: nombre, últimos 4 dígitos, cupo, día de corte, día de pago'),
    ).toBeTruthy(),
  );
  expect(screen.getByText('Agregar Tarjeta')).toBeTruthy();
});

test('saving a card closes the sheet and adds it to the list and the summary', async () => {
  await renderCards();
  const user = userEvent.setup();
  await press('Nueva');
  await waitFor(() => expect(screen.getByText('Agregar Tarjeta')).toBeTruthy());

  await user.type(screen.getByLabelText('Nombre de la tarjeta'), 'Falabella');
  await user.type(screen.getByLabelText('Últimos 4 dígitos'), '0099');
  await user.type(screen.getByLabelText('Cupo total'), '2000000');
  await user.type(screen.getByLabelText('Día de corte'), '5');
  await user.type(screen.getByLabelText('Día de pago'), '1');
  await user.press(screen.getByRole('button', { name: 'Guardar Tarjeta' }));

  await waitFor(() => expect(screen.getByText('Falabella')).toBeTruthy());
  expect(screen.queryByText('Agregar Tarjeta')).toBeNull();
  expect(screen.getByText('4 tarjetas')).toBeTruthy();
  expect(screen.getByText('$20.000.000')).toBeTruthy();
  expect(screen.getByText('Visa •••• 0099')).toBeTruthy();
  expect(screen.getByText('Corte 05 · Pago 01')).toBeTruthy();
});

test('says there are no cards, with both ways to add one', async () => {
  class None extends MockCreditCardRepository {
    override async all() {
      return Result.ok([]);
    }
  }

  await renderPage([{ provide: CreditCardRepository, useClass: None }]);

  await waitFor(() => expect(screen.getByText('No tienes tarjetas registradas')).toBeTruthy());
  expect(screen.getByText('0 tarjetas')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nueva' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Agregar tarjeta de crédito' })).toBeTruthy();
});

test('says it could not read the cards, in place of the summary and the list', async () => {
  class Broken extends MockCreditCardRepository {
    override async all() {
      return Result.fail(new Error('locked'));
    }
  }

  await renderPage([{ provide: CreditCardRepository, useClass: Broken }]);

  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(screen.getByText('No se pudieron cargar tus tarjetas.')).toBeTruthy();
  expect(screen.queryByText('Mis tarjetas registradas')).toBeNull();
  expect(screen.queryByText('Saldo utilizado total')).toBeNull();
});

test('every row is a button named after its card', async () => {
  await renderCards();

  for (const name of ['Bancolombia Black', 'Nu Mastercard', 'Amex Gold']) {
    expect(screen.getByRole('button', { name })).toBeTruthy();
  }
  expect(screen.getAllByText('chevron_right', { includeHiddenElements: true })).toHaveLength(3);
});

test('pressing a card pushes its detail over the tabs', async () => {
  await renderCards();

  await press('Nu Mastercard');

  expect(push).toHaveBeenCalledExactlyOnceWith(['/tarjeta', 'nu']);
});

test('the rows show the balance with the purchases in installments', async () => {
  const injector = await renderCards();
  await injector.get(CardPurchaseService).add('nu', { description: 'TV', installments: '6', total: '600.000' });

  await waitFor(() => expect(screen.getByText('$1.780.000')).toBeTruthy());
  expect(screen.getByText('$4.220.000')).toBeTruthy();
  expect(screen.getByText('$4.890.000')).toBeTruthy();
});

test('the bell opens the notifications', async () => {
  await renderCards();

  await press('Notificaciones');

  expect(push).toHaveBeenCalledWith(['/notificaciones']);
});

test('the bell has its dot only while something is unread', async () => {
  const injector = await renderCards();
  await waitFor(() => expect(screen.getByLabelText('Sin leer')).toBeTruthy());

  const notifications = injector.get(NotificationService);
  await notifications.markRead('cutoff-nu');
  expect(screen.getByLabelText('Sin leer')).toBeTruthy();
  await notifications.markRead('due-luz');

  await waitFor(() => expect(screen.queryByLabelText('Sin leer')).toBeNull());
});
