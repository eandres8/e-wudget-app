import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { MockCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/mock-card-subscription.repository.ts';
import {
  CardSubscriptionService,
  type CardSubscriptionDraft,
} from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let service: CardSubscriptionService;
let repository: CardSubscriptionRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [
      { provide: CardSubscriptionRepository, useClass: MockCardSubscriptionRepository },
      CardSubscriptionService,
    ],
  });
  service = injector.get(CardSubscriptionService);
  repository = injector.get(CardSubscriptionRepository);
});

const draft = (changes: Partial<CardSubscriptionDraft> = {}): CardSubscriptionDraft => ({
  name: 'Spotify Duo',
  frequency: 'monthly',
  amount: '21.900',
  chargeDay: '18',
  chargeMonth: '',
  ...changes,
});

const stored = async () => {
  const read = await service.ofCard('c1');
  if (!read.isOk) throw read.error;
  return read.data;
};

const added = async (changes: Partial<CardSubscriptionDraft> = {}) => {
  const saved = await service.add('c1', draft(changes));
  if (!saved.isOk) throw saved.error;
  return saved.data;
};

test('adds an active monthly subscription', async () => {
  const saved = await service.add('c1', draft());

  expect(
    saved.isOk && [saved.data.name, saved.data.status, saved.data.frequency, saved.data.chargeDay, saved.data.chargeMonth],
  ).toEqual(['Spotify Duo', 'active', 'monthly', 18, undefined]);
  expect(service.revision()).toBe(1);
});

test('adds a yearly one with its month, and ignores the month when monthly', async () => {
  const yearly = await added({ frequency: 'yearly', chargeDay: '25', chargeMonth: '3', amount: '154.800' });
  const monthly = await added({ chargeMonth: '7' });

  expect([yearly.chargeMonth, monthly.chargeMonth]).toEqual([3, undefined]);
});

test('names what is missing, and a yearly one needs its month', async () => {
  const empty = await service.add('c1', draft({ name: '', amount: '', chargeDay: '' }));
  const noMonth = await service.add('c1', draft({ frequency: 'yearly' }));

  expect(!empty.isOk && empty.error.message).toBe('Falta completar: servicio, valor, día de cobro');
  expect(!noMonth.isOk && noMonth.error.message).toBe('Falta completar: mes de cobro');
  expect(await stored()).toHaveLength(0);
  expect(service.revision()).toBe(0);
});

test.each([
  ['a day of 32', { chargeDay: '32' }],
  ['a zero amount', { amount: '0' }],
  ['a month of 13', { frequency: 'yearly' as const, chargeMonth: '13' }],
])('refuses %s', async (_, changes) => {
  expect((await service.add('c1', draft(changes))).isOk).toBe(false);
  expect(await stored()).toHaveLength(0);
});

test('two identical subscriptions coexist', async () => {
  await added();
  await added();

  expect(await stored()).toHaveLength(2);
});

test('walks through every state without deleting anything', async () => {
  const subscription = await added();

  const suspended = await service.suspend(subscription);
  const resumed = suspended.isOk ? await service.resume(suspended.data) : suspended;
  const cancelled = resumed.isOk ? await service.cancel(resumed.data) : resumed;
  const reactivated = cancelled.isOk ? await service.reactivate(cancelled.data) : cancelled;

  expect([suspended, resumed, cancelled, reactivated].map((step) => step.isOk && step.data.status)).toEqual([
    'suspended',
    'active',
    'cancelled',
    'active',
  ]);
  expect(await stored()).toHaveLength(1);
  expect((await stored())[0].amount.pesos).toBe(21_900);
  expect(service.revision()).toBe(5);
});

test('an invalid transition fails and the revision stays', async () => {
  const subscription = await added();

  const resumed = await service.resume(subscription);

  expect(resumed.isOk).toBe(false);
  expect(service.revision()).toBe(1);
});

test('an edit keeps the state', async () => {
  const suspended = await service.suspend(await added());
  if (!suspended.isOk) throw suspended.error;

  const edited = await service.update(suspended.data, draft({ amount: '49.900' }));

  expect(edited.isOk && [edited.data.status, edited.data.amount.pesos]).toEqual(['suspended', 49_900]);
});

test('an invalid edit changes nothing', async () => {
  const subscription = await added();

  expect((await service.update(subscription, draft({ chargeDay: '40' }))).isOk).toBe(false);
  expect((await stored())[0].chargeDay).toBe(18);
});

test('a failed state change answers with a message and keeps the state', async () => {
  const subscription = await added();
  vi.spyOn(repository, 'update').mockResolvedValue(Result.fail(new Error('disk full')));

  const suspended = await service.suspend(subscription);

  expect(!suspended.isOk && suspended.error.message).toBe(
    'No se pudo cambiar el estado de la suscripción. Intenta de nuevo.',
  );
  expect((await stored())[0].status).toBe('active');
  expect(service.revision()).toBe(1);
});

test('a failed write answers with a message', async () => {
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk full')));

  const saved = await service.add('c1', draft());

  expect(!saved.isOk && saved.error.message).toBe('No se pudo guardar la suscripción. Intenta de nuevo.');
  expect(service.revision()).toBe(0);
});
