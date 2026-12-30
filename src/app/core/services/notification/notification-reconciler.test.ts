import { Component, signal, type Injector } from '@angular/core';
import { AppState, type AppStatus } from '@ng-native/device';
import { render } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { NoopNotificationScheduler } from '@src/app/core/services/notification-scheduler/noop-notification-scheduler.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { NotificationReconciler } from '@src/app/core/services/notification/notification-reconciler.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

@Component({ selector: 'reconciler-probe', template: '' })
class Probe {}

const error = vi.spyOn(console, 'error');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 23, 10, 0));
  error.mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  error.mockReset();
});

/** Everything asked for so far has been done. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve));
};

/** The mock database, with an empty list and the reconciler not started yet. */
const setUp = async () => {
  const status = signal<AppStatus>('active');
  let notify: (state: AppStatus) => void = () => undefined;
  const source = { current: () => status(), subscribe: (listener: typeof notify) => ((notify = listener), () => undefined) };
  const view = await render(Probe, {
    providers: [provideCoreMocks(), { provide: AppState.SOURCE, useValue: source }] as never,
  });
  const { injector } = view.componentRef;
  const repository = injector.get(NotificationRepository);
  await repository.clear();
  const scheduler = injector.get(NotificationScheduler) as NoopNotificationScheduler;
  return {
    injector,
    repository,
    scheduler,
    reconciler: injector.get(NotificationReconciler),
    replaceAll: vi.spyOn(scheduler, 'replaceAll'),
    moveTo: (state: AppStatus) => notify(state),
    ids: async () => {
      const all = await repository.all();
      if (!all.isOk) throw all.error;
      return all.data.map(({ id }) => id);
    },
    scheduledIds: () => scheduler.scheduled.map(({ id }) => id),
  };
};

const removeCards = async (service: CreditCardService) => {
  const cards = await service.cards();
  if (cards.isOk) for (const { id } of cards.data) await service.remove(id);
};
const CARD = {
  name: 'Falabella',
  network: 'visa' as const,
  last4: '1234',
  limit: '1000000',
  manualBalance: '',
  cutoffDay: '24',
  dueDay: '5',
};

test('without cards or payments there is nothing listed or scheduled', async () => {
  const { injector, reconciler, ids, scheduler } = await setUp();
  await removeCards(injector.get(CreditCardService));

  reconciler.start();
  await settle();

  expect(await ids()).toEqual([]);
  expect(scheduler.scheduled).toEqual([]);
});

test('a card recorded the day before its cutoff is listed at once and its next cutoff scheduled', async () => {
  const { injector, reconciler, ids, scheduledIds } = await setUp();
  await removeCards(injector.get(CreditCardService));
  reconciler.start();
  await settle();

  const card = await injector.get(CreditCardService).register(CARD);
  if (!card.isOk) throw card.error;
  await settle();

  expect(await ids()).toEqual([`card-cutoff:${card.data.id}:2026-12`]);
  expect(scheduledIds()).toEqual([`card-cutoff:${card.data.id}:2027-01#0`]);
});

test('moving the cutoff and deleting the card correct what is scheduled', async () => {
  const { injector, reconciler, ids, scheduler } = await setUp();
  const cards = injector.get(CreditCardService);
  await removeCards(cards);
  reconciler.start();
  const card = await cards.register({ ...CARD, cutoffDay: '15' });
  if (!card.isOk) throw card.error;
  await settle();
  expect(scheduler.scheduled[0].at).toEqual(new Date(2027, 0, 14, 9));

  await cards.update(card.data.id, { ...CARD, cutoffDay: '20' });
  await settle();
  expect(scheduler.scheduled[0].at).toEqual(new Date(2027, 0, 19, 9));

  await cards.remove(card.data.id);
  await settle();
  expect(await ids()).toEqual([]);
  expect(scheduler.scheduled).toEqual([]);
});

test('suspending a subscription cancels its charge of tomorrow', async () => {
  const { injector, reconciler, scheduledIds } = await setUp();
  const subscriptions = injector.get(CardSubscriptionService);
  const netflix = await subscriptions.add('nu', {
    name: 'Netflix',
    frequency: 'monthly',
    amount: '44900',
    chargeDay: '24',
    chargeMonth: '',
  });
  if (!netflix.isOk) throw netflix.error;
  const id = `subscription-charge:${netflix.data.id}:2026-12#0`;
  reconciler.start();
  await settle();
  expect(scheduledIds()).toContain(id);

  await subscriptions.suspend(netflix.data);
  await settle();

  expect(scheduledIds()).not.toContain(id);
});

test('creating a service tells nothing until it is paid', async () => {
  const { injector, reconciler, ids, scheduledIds } = await setUp();
  reconciler.start();
  await settle();
  const before = await ids();

  const service = await injector.get(CatalogService).saveService({ name: 'Telefonía', icon: 'call' });
  if (!service.isOk) throw service.error;
  await settle();
  expect(await ids()).toEqual(before);
  expect(scheduledIds().some((id) => id.startsWith('service-due'))).toBe(false);

  await injector.get(LedgerService).registerMovement({
    kind: 'expense',
    concept: 'Recibo',
    amount: '50000',
    category: categoriesOf('expense')[0],
    tags: [],
    service: service.data,
  });
  await settle();
  expect(await ids()).toEqual(before);
  expect(scheduledIds()).toContain(`service-due:${service.data.id}:2027-01#0`);
});

test('any number of changes during a run ask for a single run more', async () => {
  const { injector, reconciler, replaceAll, scheduler } = await setUp();
  let release: () => void = () => undefined;
  replaceAll.mockImplementationOnce(() => new Promise((resolve) => (release = () => resolve(Result.ok(undefined)))));
  reconciler.start();
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(1);

  await injector.get(CatalogService).saveService({ name: 'Uno', icon: 'call' });
  await settle();
  await injector.get(CatalogService).saveService({ name: 'Dos', icon: 'call' });
  await settle();
  scheduler.granted.set(true);
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(1);

  release();
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(2);
});

test('runs when the app comes back to the front, a notification arrives or the permission is given', async () => {
  const { reconciler, replaceAll, scheduler, moveTo } = await setUp();
  reconciler.start();
  await settle();
  replaceAll.mockClear();

  moveTo('background');
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(0);
  moveTo('active');
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(1);
  scheduler.arrived.set({});
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(2);
  scheduler.granted.set(true);
  await settle();
  expect(replaceAll).toHaveBeenCalledTimes(3);
});

test.each([
  ['the cards', (injector: Injector) => vi.spyOn(injector.get(CreditCardRepository), 'all')],
  ['the subscriptions', (injector: Injector) => vi.spyOn(injector.get(CardSubscriptionRepository), 'ofCard')],
])('when %s cannot be read, the list and the system stay as they were', async (_case, spyOnRead) => {
  const { injector, reconciler, repository, replaceAll } = await setUp();
  const writes = [vi.spyOn(repository, 'apply'), vi.spyOn(repository, 'clear')];
  spyOnRead(injector).mockResolvedValue(Result.fail(new Error('locked')));

  reconciler.start();
  await settle();

  for (const write of writes) expect(write).not.toHaveBeenCalled();
  expect(replaceAll).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalled();
});

test('a failure of the system does not keep the list from being updated', async () => {
  const { reconciler, replaceAll, ids } = await setUp();
  replaceAll.mockResolvedValue(Result.fail(new Error('no')));

  reconciler.start();
  await settle();

  expect((await ids()).length).toBeGreaterThan(0);
  expect(error).toHaveBeenCalled();
});

test('recreating the database empties the list and cancels what was scheduled', async () => {
  const { injector, reconciler, ids, scheduler } = await setUp();
  reconciler.start();
  await settle();
  expect(await ids()).not.toEqual([]);
  expect(scheduler.scheduled).not.toEqual([]);

  // The new database has nothing.
  vi.spyOn(injector.get(CreditCardRepository), 'all').mockResolvedValue(Result.ok([]));
  injector.get(DatabaseGeneration).bump();
  await settle();

  expect(await ids()).toEqual([]);
  expect(scheduler.scheduled).toEqual([]);
});

test('a run caught by the reset leaves nothing of the old database', async () => {
  const { injector, reconciler, ids, scheduler } = await setUp();
  const cards = injector.get(CreditCardRepository);
  const old = await cards.all();
  let answer: () => void = () => undefined;
  const all = vi.spyOn(cards, 'all');
  all.mockImplementationOnce(() => new Promise((resolve) => (answer = () => resolve(old))));
  all.mockResolvedValue(Result.ok([]));
  reconciler.start();
  await settle();

  injector.get(DatabaseGeneration).bump();
  await settle();
  answer();
  await settle();

  expect(await ids()).toEqual([]);
  expect(scheduler.scheduled).toEqual([]);
});
