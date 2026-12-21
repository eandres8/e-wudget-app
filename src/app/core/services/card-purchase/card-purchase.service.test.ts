import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { MockCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/mock-card-purchase.repository.ts';
import {
  CardPurchaseService,
  type CardPurchaseDraft,
} from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let service: CardPurchaseService;
let repository: CardPurchaseRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [{ provide: CardPurchaseRepository, useClass: MockCardPurchaseRepository }, CardPurchaseService],
  });
  service = injector.get(CardPurchaseService);
  repository = injector.get(CardPurchaseRepository);
});

const draft = (changes: Partial<CardPurchaseDraft> = {}): CardPurchaseDraft => ({
  description: 'Tiquetes Avianca',
  installments: '6',
  total: '1.140.000',
  ...changes,
});

const stored = async (cardId = 'c1') => {
  const read = await service.ofCard(cardId);
  if (!read.isOk) throw read.error;
  return read.data;
};

test('adds a purchase dated today', async () => {
  const saved = await service.add('c1', draft());

  expect(saved.isOk && [saved.data.description, saved.data.installments, saved.data.total.pesos]).toEqual([
    'Tiquetes Avianca',
    6,
    1_140_000,
  ]);
  expect(saved.isOk && saved.data.installmentAmount.pesos).toBe(190_000);
  expect(saved.isOk && saved.data.purchasedAt.toDateString()).toBe(new Date().toDateString());
  expect(await stored()).toHaveLength(1);
  expect(service.revision()).toBe(1);
});

test('names what is missing and stores nothing', async () => {
  const saved = await service.add('c1', draft({ description: ' ', installments: '', total: '' }));

  expect(!saved.isOk && saved.error.message).toBe('Falta completar: comercio o descripción, cuotas, valor total');
  expect(await stored()).toHaveLength(0);
  expect(service.revision()).toBe(0);
});

test.each([
  ['zero installments', { installments: '0' }],
  ['fractional installments', { installments: '2,5' }],
  ['a zero total', { total: '0' }],
])('refuses %s', async (_, changes) => {
  expect((await service.add('c1', draft(changes))).isOk).toBe(false);
  expect(await stored()).toHaveLength(0);
});

test('two identical purchases coexist', async () => {
  await service.add('c1', draft());
  await service.add('c1', draft());

  const all = await stored();
  expect(all).toHaveLength(2);
  expect(new Set(all.map((item) => item.id)).size).toBe(2);
});

test('edits a purchase and keeps its date', async () => {
  const added = await service.add('c1', draft());
  if (!added.isOk) throw added.error;

  const edited = await service.update(added.data, draft({ installments: '12', total: '2.400.000' }));

  expect(edited.isOk && [edited.data.installments, edited.data.total.pesos, edited.data.purchasedAt]).toEqual([
    12,
    2_400_000,
    added.data.purchasedAt,
  ]);
  expect(service.revision()).toBe(2);
});

test('an invalid edit changes nothing', async () => {
  const added = await service.add('c1', draft());
  if (!added.isOk) throw added.error;

  expect((await service.update(added.data, draft({ total: '0' }))).isOk).toBe(false);
  expect((await stored())[0].total.pesos).toBe(1_140_000);
  expect(service.revision()).toBe(1);
});

test('removes a purchase', async () => {
  const added = await service.add('c1', draft());
  if (!added.isOk) throw added.error;

  expect((await service.remove(added.data)).isOk).toBe(true);
  expect(await stored()).toHaveLength(0);
  expect(service.revision()).toBe(2);
});

test('a failed write answers with a message and the revision stays', async () => {
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk full')));

  const saved = await service.add('c1', draft());

  expect(!saved.isOk && saved.error.message).toBe('No se pudo guardar la compra. Intenta de nuevo.');
  expect(service.revision()).toBe(0);
});

test('a failed removal keeps the purchase', async () => {
  const added = await service.add('c1', draft());
  if (!added.isOk) throw added.error;
  vi.spyOn(repository, 'remove').mockResolvedValue(Result.fail(new Error('locked')));

  const removed = await service.remove(added.data);

  expect(!removed.isOk && removed.error.message).toBe('No se pudo eliminar la compra. Intenta de nuevo.');
  expect(await stored()).toHaveLength(1);
  expect(service.revision()).toBe(1);
});
