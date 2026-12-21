import { expect, test } from 'vitest';

import { CardAccount } from '@src/app/core/entities/card-account.ts';
import { CardPurchase } from '@src/app/core/entities/card-purchase.ts';
import { CreditCard } from '@src/app/core/entities/credit-card.ts';
import { CreditLine } from '@src/app/core/entities/credit-line.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { moment } from '@src/app/core/utils/calendar.ts';

const today = moment({ year: 2026, month: 11, day: 20 });

const card = (manual: number, limit = 8_000_000): CreditCard => {
  const made = CreditCard.register(
    {
      name: 'Black',
      network: 'visa',
      last4: '4821',
      limit: Money.of(limit),
      manualBalance: Money.of(manual),
      cutoffDay: 15,
      dueDay: 2,
    },
    'c1',
    today,
  );
  if (!made.isOk) throw made.error;
  return made.data;
};

const purchase = (total: number, installments: number, bought = moment({ year: 2026, month: 6, day: 12 })) => {
  const made = CardPurchase.register({ description: 'Compra', installments, total: Money.of(total) }, 'p', 'c1', bought);
  if (!made.isOk) throw made.error;
  return made.data;
};

test('the balance is the manual one plus what the purchases still owe', () => {
  const account = CardAccount.of(card(1_000_000), [purchase(4_560_000, 12)], today);

  expect([account.used.pesos, account.available.pesos]).toEqual([3_280_000, 4_720_000]);
});

test('a card without purchases keeps its manual balance', () => {
  const account = CardAccount.of(card(2_450_000), [], today);

  expect([account.used.pesos, account.available.pesos, account.purchases.length]).toEqual([2_450_000, 5_550_000, 0]);
});

test('exposes each purchase with its progress', () => {
  const [item] = CardAccount.of(card(0), [purchase(4_560_000, 12)], today).purchases;

  expect([item.billed, item.current, item.installmentAmount.pesos, item.pending.pesos, item.paid]).toEqual([
    6, 7, 380_000, 2_280_000, false,
  ]);
});

test('a paid purchase adds nothing', () => {
  const old = purchase(300_000, 3, moment({ year: 2025, month: 1, day: 1 }));
  const account = CardAccount.of(card(0), [old], today);

  expect([account.used.pesos, account.purchases[0].paid]).toEqual([0, true]);
});

test('an overdrawn account has nothing available', () => {
  expect(CardAccount.of(card(9_000_000), [], today).available.pesos).toBe(0);
});

test('a line adds up the derived balances', () => {
  const line = CreditLine.of([CardAccount.of(card(1_000_000), [purchase(4_560_000, 12)], today)]);

  expect([line.used.pesos, line.available.pesos, line.limit.pesos]).toEqual([3_280_000, 4_720_000, 8_000_000]);
});
