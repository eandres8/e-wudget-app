import { PlatformLocation } from '@angular/common';
import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@ng-native/testing';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { NotificationsPage } from '@src/app/ui/notifications/view/notifications-page/notifications.page.ts';

let back: ReturnType<typeof vi.fn>;

beforeEach(() => {
  back = vi.fn();
});

const renderPage = (providers: unknown[] = []) =>
  render(NotificationsPage, {
    providers: [
      provideCoreMocks(),
      { provide: NativeNavigation, useValue: { back, push: vi.fn() } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => '/inicio' } },
      ...providers,
    ] as never,
  });

const press = (name: string | RegExp) => userEvent.setup().press(screen.getByRole('button', { name }));

test('lists the notifications with the unread count', async () => {
  await renderPage();

  await waitFor(() => expect(screen.getByText('2 sin leer')).toBeTruthy());
  expect(screen.getByRole('header', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.getByText('Fecha de corte: Nu Mastercard •••• 0042')).toBeTruthy();
  expect(screen.getByText(/saldo utilizado de \$1\.180\.000/)).toBeTruthy();
  expect(screen.getByText(/Valor estimado: aprox\. \$178\.400/)).toBeTruthy();
  expect(screen.getByText('Cargo confirmado: Netflix ($44.900)')).toBeTruthy();
});

test('filters by category and offers no link for a service', async () => {
  await renderPage();
  await waitFor(() => expect(screen.getByText('2 sin leer')).toBeTruthy());

  await press('Servicios');

  expect(screen.getByText(/Luz \/ Energía vence el/)).toBeTruthy();
  expect(screen.queryByText(/Fecha de corte/)).toBeNull();
  expect(screen.queryByRole('button', { name: /^Ver / })).toBeNull();
});

test('goes back', async () => {
  await renderPage();

  await press('Volver');

  expect(back).toHaveBeenCalledTimes(1);
});

test('says it could not read them', async () => {
  class Broken extends NotificationRepository {
    async all() {
      return Result.fail(new Error('locked'));
    }
  }

  await renderPage([{ provide: NotificationRepository, useClass: Broken }]);

  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(screen.getByText('No se pudieron cargar tus notificaciones.')).toBeTruthy();
});
