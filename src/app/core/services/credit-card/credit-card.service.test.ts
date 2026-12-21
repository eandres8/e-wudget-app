import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { MockCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/mock-card-purchase.repository.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { CreditCardService, type CreditCardDraft } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let service: CreditCardService;
let cards: CreditCardRepository;
let purchases: CardPurchaseRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [
      { provide: CreditCardRepository, useClass: MockCreditCardRepository },
      { provide: CardPurchaseRepository, useClass: MockCardPurchaseRepository },
      CreditCardService,
    ],
  });
  service = injector.get(CreditCardService);
  cards = injector.get(CreditCardRepository);
  purchases = injector.get(CardPurchaseRepository);
});

const draft = (changes: Partial<CreditCardDraft> = {}): CreditCardDraft => ({
  name: 'Davivienda',
  network: 'visa',
  last4: '0042',
  limit: '5.000.000',
  manualBalance: '1.200.000',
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

  expect(saved.isOk && [saved.data.name, saved.data.last4, saved.data.limit.pesos, saved.data.manualBalance.pesos]).toEqual([
    'Davivienda',
    '0042',
    5_000_000,
    1_200_000,
  ]);
  expect(saved.isOk && [saved.data.cutoffDay, saved.data.dueDay]).toEqual([15, 2]);
  expect(await count()).toBe(before + 1);
});

test('an empty balance is $0', async () => {
  const saved = await service.register(draft({ manualBalance: '' }));

  expect(saved.isOk && saved.data.manualBalance.pesos).toBe(0);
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

const firstId = async () => {
  const all = await cards.all();
  if (!all.isOk) throw all.error;
  return all.data[0].id;
};

test('finds a card by id; a missing one is undefined', async () => {
  const id = await firstId();
  const found = await service.byId(id);
  const missing = await service.byId('nope');

  expect(found.isOk && found.data?.id).toBe(id);
  expect(missing.isOk && missing.data).toBeUndefined();
});

test('edits a card and keeps its identity and creation date', async () => {
  const id = await firstId();
  const before = await service.byId(id);
  if (!before.isOk) throw before.error;

  const saved = await service.update(id, draft({ name: 'Renombrada', limit: '10.000.000' }));

  expect(saved.isOk && [saved.data.id, saved.data.name, saved.data.limit.pesos]).toEqual([id, 'Renombrada', 10_000_000]);
  expect(saved.isOk && saved.data.createdAt).toEqual(before.data?.createdAt);
  expect(service.revision()).toBe(1);
});

test('an invalid edit changes nothing', async () => {
  const id = await firstId();

  const saved = await service.update(id, draft({ limit: '0' }));

  expect(saved.isOk).toBe(false);
  expect(service.revision()).toBe(0);
  const after = await service.byId(id);
  expect(after.isOk && after.data?.name).not.toBe('Davivienda');
});

test('editing a card that is gone fails', async () => {
  const saved = await service.update('nope', draft());

  expect(!saved.isOk && saved.error.message).toBe('La tarjeta ya no existe');
});

test('a failed edit answers with the message to show', async () => {
  vi.spyOn(cards, 'update').mockResolvedValue(Result.fail(new Error('disk full')));

  const saved = await service.update(await firstId(), draft());

  expect(!saved.isOk && saved.error.message).toBe('No se pudo guardar la tarjeta. Intenta de nuevo.');
  expect(service.revision()).toBe(0);
});

test('removes a card and raises the revision', async () => {
  const id = await firstId();

  const removed = await service.remove(id);

  expect(removed.isOk).toBe(true);
  const gone = await service.byId(id);
  expect(gone.isOk && gone.data).toBeUndefined();
  expect(service.revision()).toBe(1);
});

test('a failed removal keeps the card and the revision', async () => {
  vi.spyOn(cards, 'remove').mockResolvedValue(Result.fail(new Error('locked')));
  const id = await firstId();

  const removed = await service.remove(id);

  expect(!removed.isOk && removed.error.message).toBe('No se pudo eliminar la tarjeta. Intenta de nuevo.');
  const kept = await service.byId(id);
  expect(kept.isOk && kept.data?.id).toBe(id);
  expect(service.revision()).toBe(0);
});

test('accounts add what the purchases owe to the manual balance', async () => {
  const id = await firstId();
  const card = await service.byId(id);
  if (!card.isOk || !card.data) throw new Error('missing card');
  const bought = CardPurchase.register(
    { description: 'TV', installments: 12, total: Money.of(1_200_000) },
    'p1',
    id,
    new Date(),
  );
  if (!bought.isOk) throw bought.error;
  await purchases.add(bought.data);

  const accounts = await service.accounts();

  const account = accounts.isOk ? accounts.data.find((item) => item.card.id === id) : undefined;
  expect(account?.used.pesos).toBe(card.data.manualBalance.pesos + 1_200_000);
  expect(account?.purchases).toHaveLength(1);
});

test('a purchase of another card does not count', async () => {
  const id = await firstId();
  const bought = CardPurchase.register(
    { description: 'TV', installments: 1, total: Money.of(500) },
    'p1',
    'other',
    new Date(),
  );
  if (!bought.isOk) throw bought.error;
  await purchases.add(bought.data);

  const accounts = await service.accounts();

  expect(accounts.isOk && accounts.data.find((item) => item.card.id === id)?.purchases).toEqual([]);
});

test('accounts fail when the purchases cannot be read', async () => {
  vi.spyOn(purchases, 'all').mockResolvedValue(Result.fail(new Error('unreadable')));

  expect((await service.accounts()).isOk).toBe(false);
});
