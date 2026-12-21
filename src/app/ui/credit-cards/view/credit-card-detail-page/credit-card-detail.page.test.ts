import { PlatformLocation } from '@angular/common';
import { NativeNavigation } from '@ng-native/router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CreditCardDetailPage } from '@src/app/ui/credit-cards/view/credit-card-detail-page/credit-card-detail.page.ts';

let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 20, 10, 0));
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
});
afterEach(() => vi.useRealTimers());

const open = async (id: string, providers: unknown[] = []) => {
  const view = await render(CreditCardDetailPage, {
    inputs: { id },
    providers: [
      provideCoreMocks(),
      { provide: NativeNavigation, useValue: { back, reset } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => '/tarjetas' } },
      ...providers,
    ] as never,
  });
  await waitFor(() => expect(screen.queryByText('Cargando tarjeta…')).toBeNull());
  return view.componentRef.injector;
};

const user = () => userEvent.setup();
const press = (name: string) => user().press(screen.getByRole('button', { name }));
/** The dialog's action shares its name with another control: it is the last one drawn. */
const pressLast = (name: string) => {
  const buttons = screen.getAllByRole('button', { name });
  return user().press(buttons[buttons.length - 1]);
};

test('shows the header, the card and its two sections', async () => {
  await open('bancolombia');

  expect(screen.getByRole('header', { name: 'Detalle de Tarjeta' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Volver' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Editar tarjeta' })).toBeTruthy();
  expect(screen.getByText('Bancolombia Black')).toBeTruthy();
  expect(screen.getByText('Visa •••• 4821 · Corte 15 · Pago 02')).toBeTruthy();
  expect(screen.getByText('$2.450.000')).toBeTruthy();
  expect(screen.getByText('$5.550.000')).toBeTruthy();
  expect(screen.getByText('Compras y Cuotas · 0')).toBeTruthy();
  expect(screen.getByText('No hay compras en esta tarjeta')).toBeTruthy();
  expect(screen.getByText('Suscripciones · 0')).toBeTruthy();
  expect(screen.getByText('No hay suscripciones en esta tarjeta')).toBeTruthy();
});

test('goes back from the header', async () => {
  await open('bancolombia');

  await press('Volver');

  expect(back).toHaveBeenCalledTimes(1);
});

test('says the card was not found and offers the way back', async () => {
  await open('no-existe');

  expect(screen.getByText('Tarjeta no encontrada')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar tarjeta' })).toBeNull();
  await press('Volver a tarjetas');
  expect(back).toHaveBeenCalledTimes(1);
});

test('says the card could not be read', async () => {
  class Broken extends MockCreditCardRepository {
    override async byId() {
      return Result.fail(new Error('locked'));
    }
  }

  await open('bancolombia', [{ provide: CreditCardRepository, useClass: Broken }]);

  expect(screen.getByText('No se pudo cargar la tarjeta')).toBeTruthy();
});

test('edits the card from the sheet and shows the new available limit', async () => {
  await open('bancolombia');

  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Tarjeta')).toBeTruthy());
  expect(screen.getByText('Saldo manual')).toBeTruthy();
  const limit = screen.getByLabelText('Cupo total');
  await user().clear(limit);
  await user().type(limit, '10000000');
  await press('Guardar Cambios');

  await waitFor(() => expect(screen.queryByText('Editar Tarjeta')).toBeNull());
  expect(screen.getByText('$7.550.000')).toBeTruthy();
});

test('an invalid edit keeps the sheet open with the error', async () => {
  await open('bancolombia');
  await press('Editar tarjeta');
  await waitFor(() => expect(screen.getByText('Editar Tarjeta')).toBeTruthy());
  await user().clear(screen.getByLabelText('Nombre de la tarjeta'));

  await press('Guardar Cambios');

  await waitFor(() => expect(screen.getByText('Falta completar: nombre')).toBeTruthy());
  expect(screen.getByText('Editar Tarjeta')).toBeTruthy();
});

test('cancelling the edit leaves the card as it was', async () => {
  await open('bancolombia');
  await press('Editar');
  await waitFor(() => expect(screen.getByText('Editar Tarjeta')).toBeTruthy());

  await press('Cancelar');

  await waitFor(() => expect(screen.queryByText('Editar Tarjeta')).toBeNull());
  expect(screen.getByText('$5.550.000')).toBeTruthy();
});

test('registers a purchase, which raises the balance and lowers the available limit', async () => {
  await open('bancolombia');

  await press('Agregar compra');
  await waitFor(() => expect(screen.getByText('Nueva Compra')).toBeTruthy());
  await user().type(screen.getByLabelText('Comercio o descripción'), 'Tiquetes Avianca');
  await user().type(screen.getByLabelText('Cuotas'), '6');
  await user().type(screen.getByLabelText('Valor total'), '1140000');
  await press('Guardar Compra');

  await waitFor(() => expect(screen.getByText('Tiquetes Avianca')).toBeTruthy());
  expect(screen.queryByText('Nueva Compra')).toBeNull();
  expect(screen.getByText('20 Nov 2026 · Cuota 1 de 6')).toBeTruthy();
  expect(screen.getByText('$190.000 / mes')).toBeTruthy();
  expect(screen.getByText('Compras y Cuotas · 1')).toBeTruthy();
  expect(screen.getByText('$3.590.000')).toBeTruthy();
  expect(screen.getByText('$4.410.000')).toBeTruthy();
});

test('an invalid purchase keeps the sheet open with the error', async () => {
  await open('bancolombia');
  await press('Agregar compra');
  await waitFor(() => expect(screen.getByText('Nueva Compra')).toBeTruthy());

  await press('Guardar Compra');

  await waitFor(() =>
    expect(screen.getByText('Falta completar: comercio o descripción, cuotas, valor total')).toBeTruthy(),
  );
  expect(screen.getByText('Nueva Compra')).toBeTruthy();
});

test('deleting a purchase asks first and then lowers the balance', async () => {
  const injector = await open('bancolombia');
  await injector.get(CardPurchaseService).add('bancolombia', { description: 'TV', installments: '12', total: '1200000' });
  await waitFor(() => expect(screen.getByText('$3.650.000')).toBeTruthy());

  await press('Eliminar TV');
  await waitFor(() => expect(screen.getByText('Eliminar compra')).toBeTruthy());
  await pressLast('Eliminar');

  await waitFor(() => expect(screen.queryByText('TV')).toBeNull());
  expect(screen.getByText('$2.450.000')).toBeTruthy();
  expect(screen.getByText('No hay compras en esta tarjeta')).toBeTruthy();
});

test('registers a subscription and suspends it from its panel', async () => {
  await open('bancolombia');

  await press('Agregar suscripción');
  await waitFor(() => expect(screen.getByText('Nueva Suscripción')).toBeTruthy());
  await user().type(screen.getByLabelText('Servicio'), 'Spotify Duo');
  await user().type(screen.getByLabelText('Valor'), '21900');
  await user().type(screen.getByLabelText('Día de cobro'), '18');
  await press('Guardar Suscripción');

  await waitFor(() => expect(screen.getByText('Spotify Duo')).toBeTruthy());
  expect(screen.getByText('Cobro día 18 · Mensual')).toBeTruthy();
  expect(screen.getByText('Activa')).toBeTruthy();
  expect(screen.getByText('Suscripciones · 1')).toBeTruthy();

  await press('Spotify Duo');
  await waitFor(() => expect(screen.getByText('Suscripción activa')).toBeTruthy());
  expect(screen.getByText('Día 18 de cada mes')).toBeTruthy();
  await press('Suspender');

  await waitFor(() => expect(screen.getByText('Suspendida')).toBeTruthy());
  expect(screen.getByText('Suscripciones · 0')).toBeTruthy();
  expect(screen.getByText('Spotify Duo')).toBeTruthy();
});

test('the month shows only for a yearly subscription', async () => {
  await open('bancolombia');
  await press('Agregar suscripción');
  await waitFor(() => expect(screen.getByText('Nueva Suscripción')).toBeTruthy());
  expect(screen.queryByLabelText('Mes de cobro')).toBeNull();

  await press('Anual');

  await waitFor(() => expect(screen.getByLabelText('Mes de cobro')).toBeTruthy());
});

test('cancelling a subscription asks first, keeps it in the list and can reactivate it', async () => {
  const injector = await open('bancolombia');
  await injector.get(CardSubscriptionService).add('bancolombia', {
    name: 'Netflix Plan Estándar',
    frequency: 'monthly',
    amount: '44900',
    chargeDay: '10',
    chargeMonth: '',
  });
  await waitFor(() => expect(screen.getByText('Netflix Plan Estándar')).toBeTruthy());

  await press('Netflix Plan Estándar');
  await waitFor(() => expect(screen.getByText('Suscripción activa')).toBeTruthy());
  await press('Cancelar');
  await waitFor(() => expect(screen.getAllByText('Cancelar suscripción').length).toBeGreaterThan(0));
  await pressLast('Cancelar suscripción');

  await waitFor(() => expect(screen.getByText('Cancelada')).toBeTruthy());
  expect(screen.getByText('Netflix Plan Estándar')).toBeTruthy();

  await press('Netflix Plan Estándar');
  await waitFor(() => expect(screen.getByText('Suscripción cancelada')).toBeTruthy());
  await press('Reactivar');

  await waitFor(() => expect(screen.getByText('Activa')).toBeTruthy());
});

test('deleting the card shows what goes with it, then goes back', async () => {
  const injector = await open('bancolombia');
  await injector.get(CardPurchaseService).add('bancolombia', { description: 'TV', installments: '3', total: '300000' });
  await injector.get(CardSubscriptionService).add('bancolombia', {
    name: 'Netflix',
    frequency: 'monthly',
    amount: '44900',
    chargeDay: '10',
    chargeMonth: '',
  });
  await waitFor(() => expect(screen.getByText('Netflix')).toBeTruthy());
  await waitFor(() => expect(screen.getByText('TV')).toBeTruthy());

  await press('Eliminar');
  await waitFor(() => expect(screen.getByText('Eliminar tarjeta')).toBeTruthy());
  expect(screen.getByText('1 compra')).toBeTruthy();
  expect(screen.getByText('1 suscripción')).toBeTruthy();
  await pressLast('Eliminar');

  await waitFor(() => expect(back).toHaveBeenCalledTimes(1));
});

test('cancelling the deletion keeps the card', async () => {
  await open('bancolombia');
  await press('Eliminar');
  await waitFor(() => expect(screen.getByText('Eliminar tarjeta')).toBeTruthy());

  await pressLast('Cancelar');

  await waitFor(() => expect(screen.queryByText('Eliminar tarjeta')).toBeNull());
  expect(back).not.toHaveBeenCalled();
  expect(screen.getByText('Bancolombia Black')).toBeTruthy();
});
