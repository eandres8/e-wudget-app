import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { CreditCardService, type CreditCardDraft } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let service: CreditCardService;
let cards: CreditCardRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [{ provide: CreditCardRepository, useClass: MockCreditCardRepository }, CreditCardService],
  });
  service = injector.get(CreditCardService);
  cards = injector.get(CreditCardRepository);
});

const draft = (changes: Partial<CreditCardDraft> = {}): CreditCardDraft => ({
  name: 'Davivienda',
  network: 'visa',
  last4: '0042',
  limit: '5.000.000',
  used: '1.200.000',
  cutoffDay: '15',
  dueDay: '02',
  ...changes,
});

const count = async () => {
  const all = await cards.all();
  return all.isOk ? all.data.length : -1;
};

test('registers a card from what was typed', async () => {
  const before = await count();
  const saved = await service.register(draft());

  expect(saved.isOk && [saved.data.name, saved.data.last4, saved.data.limit.pesos, saved.data.used.pesos]).toEqual([
    'Davivienda',
    '0042',
    5_000_000,
    1_200_000,
  ]);
  expect(saved.isOk && [saved.data.cutoffDay, saved.data.dueDay]).toEqual([15, 2]);
  expect(await count()).toBe(before + 1);
});

test('an empty balance is $0', async () => {
  const saved = await service.register(draft({ used: '' }));

  expect(saved.isOk && [saved.data.used.pesos, saved.data.available.pesos]).toEqual([0, 5_000_000]);
});

test('names what is missing, in Spanish, and stores nothing', async () => {
  const before = await count();
  const saved = await service.register(draft({ name: ' ', limit: '', dueDay: '' }));

  expect(!saved.isOk && saved.error.message).toBe('Falta completar: nombre, cupo, día de pago');
  expect(await count()).toBe(before);
  expect(service.revision()).toBe(0);
});

test.each([
  ['digits that are not 4', { last4: '12' }],
  ['a zero limit', { limit: '0' }],
  ['a day out of range', { cutoffDay: '32' }],
  ['a day that is not a number', { dueDay: '1a' }],
])('refuses %s without storing', async (_, changes) => {
  const before = await count();
  const saved = await service.register(draft(changes));

  expect(saved.isOk).toBe(false);
  expect(await count()).toBe(before);
  expect(service.revision()).toBe(0);
});

test('the revision goes up only when the card is stored', async () => {
  await service.register(draft());
  expect(service.revision()).toBe(1);

  await service.register(draft({ name: '' }));
  expect(service.revision()).toBe(1);
});

test('a write that fails answers with the message to show, and the revision stays', async () => {
  vi.spyOn(cards, 'add').mockResolvedValue(Result.fail(new Error('disk full')));

  const saved = await service.register(draft());

  expect(!saved.isOk && saved.error.message).toBe('No se pudo guardar la tarjeta. Intenta de nuevo.');
  expect(service.revision()).toBe(0);
});
