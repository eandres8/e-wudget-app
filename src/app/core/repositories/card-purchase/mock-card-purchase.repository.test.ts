import { expect, test } from 'vitest';

import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { MockCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/mock-card-purchase.repository.ts';

const purchase = (id: string, cardId: string) => {
  const made = CardPurchase.register({ description: 'TV', installments: 3, total: Money.of(900) }, id, cardId, new Date(1));
  if (!made.isOk) throw made.error;
  return made.data;
};

test('adds, filters by card, updates and removes', async () => {
  const repository = new MockCardPurchaseRepository();
  await repository.add(purchase('a', 'c1'));
  await repository.add(purchase('b', 'c2'));

  const own = await repository.ofCard('c1');
  expect(own.isOk && own.data.map((item) => item.id)).toEqual(['a']);

  const edited = purchase('a', 'c1').update({ description: 'Otra', installments: 3, total: Money.of(900) });
  if (!edited.isOk) throw edited.error;
  await repository.update(edited.data);
  await repository.remove('b');

  const all = await repository.all();
  expect(all.isOk && all.data.map((item) => [item.id, item.description])).toEqual([['a', 'Otra']]);
});

test('hands out a different id each time', () => {
  const repository = new MockCardPurchaseRepository();
  expect(repository.nextId()).not.toBe(repository.nextId());
});
