import { beforeEach, expect, test } from 'vitest';

import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';

let repository: MockCreditCardRepository;

beforeEach(() => {
  repository = new MockCreditCardRepository();
});

const card = (id: string) =>
  new CreditCard({
    id,
    name: 'Nu',
    network: 'visa',
    last4: '0042',
    limit: Money.of(1000),
    manualBalance: Money.zero,
    cutoffDay: 15,
    dueDay: 2,
    createdAt: new Date(),
  });

test('starts with demo cards and adds new ones at the end', async () => {
  const before = await repository.all();
  await repository.add(card('new'));
  const after = await repository.all();

  expect(before.isOk && before.data.length).toBeGreaterThan(0);
  expect(after.isOk && after.data.map((item) => item.id).at(-1)).toBe('new');
  expect(after.isOk && before.isOk && after.data.length - before.data.length).toBe(1);
});

test('hands out a different id each time', () => {
  expect(repository.nextId()).not.toBe(repository.nextId());
});

test('finds a card by id, updates it and removes it', async () => {
  await repository.add(card('new'));
  const found = await repository.byId('new');
  const missing = await repository.byId('nope');
  expect(found.isOk && found.data?.id).toBe('new');
  expect(missing.isOk && missing.data).toBeUndefined();

  const edited = card('new').update({
    name: 'Otro',
    network: 'visa',
    last4: '0042',
    limit: Money.of(1000),
    manualBalance: Money.zero,
    cutoffDay: 15,
    dueDay: 2,
  });
  if (!edited.isOk) throw edited.error;
  await repository.update(edited.data);
  const renamed = await repository.byId('new');
  expect(renamed.isOk && renamed.data?.name).toBe('Otro');

  await repository.remove('new');
  const gone = await repository.byId('new');
  expect(gone.isOk && gone.data).toBeUndefined();
});
