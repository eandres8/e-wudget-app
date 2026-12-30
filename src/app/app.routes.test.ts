import { Component, inject } from '@angular/core';
import { Router, withComponentInputBinding } from '@angular/router';
import { NativeStackOutlet, provideNativeRouter } from '@ng-native/router';
import { expect, test } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { routes } from '@src/app/app.routes.ts';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';

@Component({
  selector: 'routes-probe',
  imports: [NativeStackOutlet],
  template: '<native-stack-outlet />',
})
class Probe {
  constructor() {
    void inject(Router).navigateByUrl('/loan/davivienda');
  }
}

@Component({
  selector: 'card-routes-probe',
  imports: [NativeStackOutlet],
  template: '<native-stack-outlet />',
})
class CardProbe {
  constructor() {
    void inject(Router).navigateByUrl('/tarjeta/nu');
  }
}

test('loan/:id sits beside the tabs, not inside them', () => {
  const loan = routes.find((route) => route.path === 'loan/:id');

  expect(loan).toBeTruthy();
  expect(routes.some((route) => route.children?.some((child) => child.path === 'loan/:id'))).toBe(false);
});

test('opens the detail of the id in the url, with no bottom bar', async () => {
  await render(Probe, {
    providers: [provideCoreMocks(), provideNativeRouter(routes, withComponentInputBinding())],
  });

  expect(await screen.findByRole('header', { name: 'Detalle del Préstamo' })).toBeTruthy();
  expect(await screen.findByText('Davivienda')).toBeTruthy();
  expect(screen.getByText('Cuota #18')).toBeTruthy();
  expect(screen.queryByText('Inicio')).toBeNull();
  expect(screen.queryByText('Ajustes')).toBeNull();
});

test('tarjetas is a tab inside the shell, between prestamos and ajustes', () => {
  const tabs = routes.find((route) => route.path === '')?.children?.map((child) => child.path);

  expect(tabs).toEqual(['inicio', 'prestamos', 'tarjetas', 'ajustes', '']);
});

test('tarjeta/:id sits beside the tabs, not inside them', () => {
  expect(routes.some((route) => route.path === 'tarjeta/:id')).toBe(true);
  expect(routes.some((route) => route.children?.some((child) => child.path === 'tarjeta/:id'))).toBe(false);
});

test('opens the detail of the card in the url, with no bottom bar', async () => {
  await render(CardProbe, {
    providers: [provideCoreMocks(), provideNativeRouter(routes, withComponentInputBinding())],
  });

  expect(await screen.findByRole('header', { name: 'Detalle de Tarjeta' })).toBeTruthy();
  expect(await screen.findByText('Nu Mastercard')).toBeTruthy();
  expect(screen.getByText('Mastercard •••• 0042 · Corte 10 · Pago 25')).toBeTruthy();
  expect(screen.queryByText('Inicio')).toBeNull();
  expect(screen.queryByText('Ajustes')).toBeNull();
});

@Component({
  selector: 'notification-routes-probe',
  imports: [NativeStackOutlet],
  template: '<native-stack-outlet />',
})
class NotificationProbe {
  constructor() {
    void inject(Router).navigateByUrl('/notificaciones');
  }
}

test('notificaciones opens with no bottom bar, and "Ver tarjeta" leads to the card', async () => {
  await render(NotificationProbe, {
    providers: [provideCoreMocks(), provideNativeRouter(routes, withComponentInputBinding())],
  });

  expect(await screen.findByRole('header', { name: 'Notificaciones' })).toBeTruthy();
  expect(screen.queryByText('Inicio')).toBeNull();
  expect(screen.queryByText('Ajustes')).toBeNull();

  await userEvent.setup().press(await screen.findByRole('button', { name: /Fecha de corte/ }));
  await userEvent.setup().press(await screen.findByRole('button', { name: 'Ver tarjeta' }));

  expect(await screen.findByRole('header', { name: 'Detalle de Tarjeta' })).toBeTruthy();
  expect(await screen.findByText('Nu Mastercard')).toBeTruthy();
});
