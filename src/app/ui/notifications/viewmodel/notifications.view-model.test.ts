import { PlatformLocation } from '@angular/common';
import { Injector } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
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

const viewModelWith = async (read: Result<readonly AppNotification[]>) => {
  const viewModel = Injector.create({
    providers: [
      NotificationsViewModel,
      { provide: NotificationService, useValue: { notifications: async () => read } },
      { provide: NativeNavigation, useValue: { push } },
      { provide: PlatformLocation, useValue: {} },
    ],
  }).get(NotificationsViewModel);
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
