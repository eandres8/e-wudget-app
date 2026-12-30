import { Component, inject, signal } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { render } from '@ng-native/testing';
import { beforeEach, expect, test, vi } from 'vitest';

import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { NoopNotificationScheduler } from '@src/app/core/services/notification-scheduler/noop-notification-scheduler.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { NotificationTapViewModel } from '@src/app/ui/notifications/viewmodel/notification-tap.view-model.ts';
import { StartupViewModel, type StartupState } from '@src/app/ui/startup/viewmodel/startup.view-model.ts';

/** Hands out each press once, like the real one. */
class PressedScheduler extends NoopNotificationScheduler {
  readonly pressed = signal(0);
  private taken = 0;

  override takeTap(): boolean {
    if (this.pressed() === this.taken) return false;
    this.taken = this.pressed();
    return true;
  }
}

@Component({ selector: 'tap-probe', template: '', providers: [NotificationTapViewModel] })
class Probe {
  readonly vm = inject(NotificationTapViewModel);
}

const push = vi.fn(() => Promise.resolve(true));
let scheduler: PressedScheduler;
let state: ReturnType<typeof signal<StartupState>>;

const open = () =>
  render(Probe, {
    providers: [
      provideCoreMocks(),
      { provide: NotificationScheduler, useValue: scheduler },
      { provide: StartupViewModel, useValue: { state } },
      { provide: NativeNavigation, useValue: { push } },
    ] as never,
  });
const settle = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  push.mockClear();
  scheduler = new PressedScheduler();
  state = signal<StartupState>('loading');
});

test('a press with the app open leads to the notifications, once', async () => {
  state.set('ready');
  await open();
  expect(push).not.toHaveBeenCalled();

  scheduler.pressed.set(1);
  await settle();
  state.set('error');
  await settle();
  state.set('ready');
  await settle();

  expect(push.mock.calls).toEqual([[['/notificaciones']]]);
});

test('the press that opened the app waits until it is ready', async () => {
  scheduler.pressed.set(1);
  await open();
  await settle();
  expect(push).not.toHaveBeenCalled();

  state.set('ready');
  await settle();

  expect(push).toHaveBeenCalledTimes(1);
});

test('during the initial setup it goes nowhere', async () => {
  scheduler.pressed.set(1);
  state.set('onboarding');
  await open();
  await settle();

  expect(push).not.toHaveBeenCalled();
});
