import { PlatformLocation } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { render } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { NotificationsViewModel } from '@src/app/ui/notifications/viewmodel/notifications.view-model.ts';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 23, 10, 0));
});
afterEach(() => vi.useRealTimers());

const date = (day: number, hours = 8) => moment({ year: 2026, month: 12, day, hours });

const cutoff = (id: string, day: number, isRead: boolean) => {
  const result = AppNotification.cardCutoff(
    { id, occurredAt: date(day), isRead },
    { cardId: 'nu', cardName: 'Nu', last4: '0042', cutoffDate: date(day), dueDate: date(25), balance: Money.of(1000) },
  );
  if (!result.isOk) throw result.error;
  return result.data;
};

const push = vi.fn(() => Promise.resolve(true));

@Component({ selector: 'notifications-probe', template: '', providers: [NotificationsViewModel] })
class Probe {
  readonly vm = inject(NotificationsViewModel);
}

const scheduler = {
  granted: signal(false),
  blocked: signal(false),
  ensurePermission: vi.fn(async () => Result.ok(true)),
  openSettings: vi.fn(),
};

const viewModelWith = async (read: Result<readonly AppNotification[]>, service: object = {}) => {
  const view = await render(Probe, {
    providers: [
      {
        provide: NotificationService,
        useValue: { revision: signal(0), notifications: async () => read, ...service },
      },
      { provide: NotificationScheduler, useValue: scheduler },
      { provide: NativeNavigation, useValue: { push } },
      { provide: PlatformLocation, useValue: {} },
    ] as never,
  });
  const viewModel = view.componentRef.instance.vm;
  await vi.waitFor(() => expect(viewModel.status()).not.toBe('loading'));
  return viewModel;
};

test('writes the moment of each notification', async () => {
  const vm = await viewModelWith(Result.ok([cutoff('a', 23, false), cutoff('b', 22, false), cutoff('c', 21, true)]));

  expect(vm.rows().map((row) => row.when)).toEqual(['Hoy, 8:00 am', 'Ayer', 'Hace 2 d']);
});

test('counts the unread ones, or says all is up to date', async () => {
  const some = await viewModelWith(Result.ok([cutoff('a', 23, false), cutoff('b', 22, false), cutoff('c', 21, true)]));
  const none = await viewModelWith(Result.ok([]));

  expect(some.subtitle()).toBe('2 sin leer');
  expect(none.subtitle()).toBe('Todo al día');
});

test('shows only the chosen category, keeping the count', async () => {
  const vm = await viewModelWith(Result.ok([cutoff('a', 23, false)]));

  vm.chooseFilter('services');
  expect(vm.rows()).toEqual([]);
  expect(vm.subtitle()).toBe('1 sin leer');

  vm.chooseFilter('cards');
  expect(vm.rows()).toHaveLength(1);
});

test('pushes the card of a notification', async () => {
  const vm = await viewModelWith(Result.ok([cutoff('a', 23, false)]));

  vm.open('a');

  expect(push).toHaveBeenCalledWith(['/tarjeta', 'nu']);
});

test('reports that they could not be read, with no subtitle', async () => {
  const vm = await viewModelWith(Result.fail(new Error('locked')));

  expect(vm.status()).toBe('error');
  expect(vm.subtitle()).toBeUndefined();
});

const built = (result: Result<AppNotification>) => {
  if (!result.isOk) throw result.error;
  return result.data;
};
const header = { id: 'a', occurredAt: date(23), isRead: false };
const card = { cardId: 'nu', cardName: 'Nu Mastercard', last4: '0042' };

test('the installments say the card, the total, the purchases and the date, not whether they are paid', async () => {
  const payment = { ...card, dueDate: date(25), amount: Money.of(150_000), purchases: 2 };
  const vm = await viewModelWith(Result.ok([built(AppNotification.cardPayment(header, payment))]));

  const [row] = vm.rows();
  expect([row.category, row.action]).toEqual(['Tarjetas', 'Ver tarjeta']);
  expect(row.title).toContain('Nu Mastercard •••• 0042');
  for (const text of ['$150.000', '2 compras', '25 Dic']) expect(row.description).toContain(text);
  expect(Object.values(row).join(' ')).not.toMatch(/pendiente|pagad|debes/i);

  vm.open('a');
  expect(push).toHaveBeenLastCalledWith(['/tarjeta', 'nu']);
});

test('a single purchase is not plural', async () => {
  const payment = { ...card, dueDate: date(25), amount: Money.of(1000), purchases: 1 };
  const vm = await viewModelWith(Result.ok([built(AppNotification.cardPayment(header, payment))]));

  expect(vm.rows()[0].description).toContain('1 compra suman');
});

test('a subscription is a charge to come, not a confirmed one', async () => {
  const charge = { ...card, subscriptionId: 'n', subscriptionName: 'Netflix', amount: Money.of(44_900), chargedAt: date(23) };
  const vm = await viewModelWith(Result.ok([built(AppNotification.subscriptionCharge(header, charge))]));

  const [row] = vm.rows();
  expect([row.category, row.action]).toEqual(['Suscripciones', 'Ver suscripción']);
  for (const text of ['previsto', 'Netflix', '$44.900', '23 Dic', 'Nu Mastercard •••• 0042']) {
    expect(row.description).toContain(text);
  }
  expect(row.title + row.description).not.toMatch(/confirmad|cargaron/i);
});

test('reads the list again when it changes', async () => {
  const revision = signal(0);
  let list = [cutoff('a', 23, false)];
  const vm = await viewModelWith(Result.ok([]), { revision, notifications: async () => Result.ok(list) });
  expect(vm.subtitle()).toBe('1 sin leer');

  list = [cutoff('a', 23, true)];
  revision.set(1);

  await vi.waitFor(() => expect(vm.subtitle()).toBe('Todo al día'));
});

test('"Activar avisos" asks for the permission, or opens the settings once it is blocked', async () => {
  const vm = await viewModelWith(Result.ok([]));
  expect(vm.remindersOff()).toBe(true);

  await vm.turnOnReminders();
  expect(scheduler.ensurePermission).toHaveBeenCalledTimes(1);
  expect(scheduler.openSettings).not.toHaveBeenCalled();

  scheduler.blocked.set(true);
  await vm.turnOnReminders();
  expect(scheduler.openSettings).toHaveBeenCalledTimes(1);
  expect(scheduler.ensurePermission).toHaveBeenCalledTimes(1);

  scheduler.granted.set(true);
  expect(vm.remindersOff()).toBe(false);
});
