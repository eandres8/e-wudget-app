import { expect, test } from 'vitest';

import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { toCreditCard, toCreditCardModel } from '@src/app/core/models/credit-card.model.ts';

test('a card survives the round trip with the zeros of its last digits', () => {
  const card = new CreditCard({
    id: 'c1',
    name: 'Nu',
    network: 'mastercard',
    last4: '0042',
    limit: Money.of(6_000_000),
    manualBalance: Money.of(1_180_000),
    cutoffDay: 10,
    dueDay: 2,
    createdAt: new Date(5000),
  });

  const model = toCreditCardModel(card);
  const back = toCreditCard(model);

  expect(model.last4).toBe('0042');
  expect([back.id, back.name, back.network, back.last4]).toEqual(['c1', 'Nu', 'mastercard', '0042']);
  expect([back.limit.pesos, back.manualBalance.pesos, back.cutoffDay, back.dueDay]).toEqual([6_000_000, 1_180_000, 10, 2]);
  expect(back.createdAt.getTime()).toBe(5000);
});
