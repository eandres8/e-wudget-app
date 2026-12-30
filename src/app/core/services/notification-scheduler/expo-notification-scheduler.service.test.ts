import { Injector } from '@angular/core';
import { DeepLinks } from '@ng-native/device';
import { Notifications, type NativeNotifications } from '@ng-native/expo/notifications';
import { Permission, type PermissionResponse } from '@ng-native/expo';
import { beforeEach, expect, test, vi } from 'vitest';

import { ExpoNotificationScheduler } from '@src/app/core/services/notification-scheduler/expo-notification-scheduler.service.ts';
import type { ScheduledReminder } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';

const GRANTED: PermissionResponse = { status: 'granted', granted: true, canAskAgain: true };
const NEVER_ASKED: PermissionResponse = { status: 'undetermined', granted: false, canAskAgain: true };
/** What Android says after one refusal: it would still show the dialog. */
const REFUSED_ONCE: PermissionResponse = { status: 'denied', granted: false, canAskAgain: true };
const BLOCKED: PermissionResponse = { status: 'denied', granted: false, canAskAgain: false };

type Request = Parameters<NativeNotifications['scheduleNotificationAsync']>[0];

/** The native module, keeping what is scheduled and the order of the calls that matter. */
class FakeNative {
  permission = GRANTED;
  answer = GRANTED;
  pending = new Map<string, Request>();
  log: string[] = [];
  lastResponse: unknown = null;
  respond: (response: unknown) => void = () => undefined;

  private readonly subscription = { remove: () => undefined };
  addNotificationReceivedListener = () => this.subscription;
  addNotificationsDroppedListener = () => this.subscription;
  addPushTokenListener = () => this.subscription;
  addNotificationResponseReceivedListener = (listener: (response: unknown) => void) => {
    this.respond = listener;
    return this.subscription;
  };
  getLastNotificationResponseAsync = async () => this.lastResponse;
  clearLastNotificationResponseAsync = async () => {
    this.lastResponse = null;
  };
  setNotificationHandler = vi.fn();
  getPermissionsAsync = async () => this.permission;
  requestPermissionsAsync = async () => {
    this.log.push('ask');
    this.permission = this.answer;
    return this.permission;
  };
  setNotificationChannelAsync = async (id: string) => {
    this.log.push(`channel ${id}`);
    return null;
  };
  getAllScheduledNotificationsAsync = async () =>
    [...this.pending].map(([identifier, { content }]) => ({ identifier, content }));
  cancelScheduledNotificationAsync = async (id: string) => {
    this.log.push(`cancel ${id}`);
    this.pending.delete(id);
  };
  scheduleNotificationAsync = async (request: Request) => {
    this.log.push(`schedule ${request.identifier}`);
    this.pending.set(request.identifier!, request);
    return request.identifier!;
  };
}

let native: FakeNative;
const openSettings = vi.fn();

const create = () =>
  Injector.create({
    providers: [
      { provide: Notifications.SOURCE, useValue: native },
      { provide: Permission.FOREGROUND, useValue: null },
      { provide: DeepLinks, useValue: { openSettings } },
      Notifications,
      ExpoNotificationScheduler,
    ],
  }).get(ExpoNotificationScheduler);

beforeEach(() => {
  native = new FakeNative();
});

const reminder = (id: string, day = 1, title = 'Corte'): ScheduledReminder => ({
  id,
  at: new Date(2027, 0, day, 9),
  title,
  body: 'Mañana',
});
const touched = () => native.log.filter((entry) => !entry.startsWith('channel'));

test('schedules each reminder at its time, on the channel', async () => {
  const result = await create().replaceAll([reminder('a', 5)]);

  expect(result.isOk).toBe(true);
  expect(native.pending.get('a')).toMatchObject({
    content: { title: 'Corte', body: 'Mañana' },
    trigger: { type: 'date', date: new Date(2027, 0, 5, 9), channelId: 'reminders' },
  });
  expect(native.log).toEqual(['channel reminders', 'schedule a']);
});

test('schedules the 50 nearest of 70', async () => {
  const reminders = Array.from({ length: 70 }, (_, index) => reminder(`r${70 - index}`, 70 - index));

  await create().replaceAll(reminders);

  expect([...native.pending.keys()]).toEqual(Array.from({ length: 50 }, (_, index) => `r${index + 1}`));
});

test('touches only the reminders that change', async () => {
  const scheduler = create();
  await scheduler.replaceAll([reminder('same'), reminder('moved', 2), reminder('renamed', 3), reminder('gone', 4)]);
  native.log = [];

  await scheduler.replaceAll([reminder('same'), reminder('moved', 6), reminder('renamed', 3, 'Otro'), reminder('new', 7)]);

  expect(touched().sort()).toEqual([
    'cancel gone',
    'cancel moved',
    'cancel renamed',
    'schedule moved',
    'schedule new',
    'schedule renamed',
  ]);
  native.log = [];
  await scheduler.replaceAll([reminder('same'), reminder('moved', 6), reminder('renamed', 3, 'Otro'), reminder('new', 7)]);
  expect(native.log).toEqual([]);
});

test('without the permission nothing is scheduled, and what was is cancelled', async () => {
  const scheduler = create();
  await scheduler.replaceAll([reminder('a')]);
  native.permission = BLOCKED;

  await scheduler.replaceAll([reminder('a'), reminder('b')]);

  expect(native.pending.size).toBe(0);
  expect(native.log.filter((entry) => entry === 'schedule b')).toEqual([]);
});

test('a failure of the module is answered, not thrown', async () => {
  native.scheduleNotificationAsync = () => Promise.reject(new Error('no'));

  expect((await create().replaceAll([reminder('a')])).isOk).toBe(false);
});

test('creates the channel before asking for the permission', async () => {
  native.permission = NEVER_ASKED;
  const scheduler = create();

  expect(await scheduler.askOnce()).toMatchObject({ data: true });

  expect(native.log).toEqual(['channel reminders', 'ask']);
  expect(scheduler.granted()).toBe(true);
});

test.each([
  ['granted', GRANTED],
  ['refused once', REFUSED_ONCE],
  ['blocked', BLOCKED],
])('does not ask after registering when it is already %s', async (_case, permission) => {
  native.permission = permission;

  await create().askOnce();

  expect(native.log).not.toContain('ask');
});

test('asks again from the button after one refusal, but not once it is blocked', async () => {
  native.permission = REFUSED_ONCE;
  native.answer = BLOCKED;
  const scheduler = create();

  expect(await scheduler.ensurePermission()).toMatchObject({ data: false });
  await scheduler.ensurePermission();

  expect(native.log.filter((entry) => entry === 'ask')).toHaveLength(1);
  expect(scheduler.blocked()).toBe(true);
});

test('shows the notifications that arrive with the app in front', async () => {
  create();

  const [handler] = native.setNotificationHandler.mock.calls[0];
  expect(await handler.handleNotification()).toMatchObject({ shouldShowBanner: true, shouldShowList: true });
});

const response = { actionIdentifier: 'default', notification: { request: { identifier: 'a#0' } } };

test('hands out a press once, with the app open', () => {
  const scheduler = create();
  expect(scheduler.takeTap()).toBe(false);

  native.respond(response);

  expect(scheduler.takeTap()).toBe(true);
  expect(scheduler.takeTap()).toBe(false);
});

test('hands out the press that opened the app, and the next launch does not see it', async () => {
  native.lastResponse = response;
  const scheduler = create();

  await vi.waitFor(() => expect(scheduler.takeTap()).toBe(true));

  const next = create();
  await new Promise((resolve) => setTimeout(resolve));
  expect(next.takeTap()).toBe(false);
});

test('opens the settings of the app', () => {
  create().openSettings();

  expect(openSettings).toHaveBeenCalledTimes(1);
});
