import { expect, test } from 'vitest';
import { at, card, facts, planOf, purchase } from '@src/app/core/entities/notification-plan/notification-plan.fixtures.ts';
import type { PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';

const now = at('2027-01-05', 10);

const paymentOf = (item: PlannedNotification | undefined) => {
  if (item?.content.kind !== 'card-payment') throw new Error('not a payment');
  return item.content;
};
const cutoffOf = (item: PlannedNotification | undefined) => {
  if (item?.content.kind !== 'card-cutoff') throw new Error('not a cutoff');
  return item.content;
};

test('a cutoff is told the day before at 9:00 am, with its due date', () => {
  const january = planOf('card-cutoff', facts({ cards: [card()] }), now).get('card-cutoff:nu:2027-01');

  expect(january?.eventOn).toEqual(at('2027-01-15'));
  expect(january?.reminders).toEqual([at('2027-01-14', 9)]);
  expect(cutoffOf(january).dueDate).toEqual(at('2027-01-25'));
});

test('in a month without the day, the cutoff is the last one', () => {
  const february = planOf('card-cutoff', facts({ cards: [card({ cutoffDay: 31 })] }), now).get('card-cutoff:nu:2027-02');

  expect(february?.eventOn).toEqual(at('2027-02-28'));
  expect(february?.reminders).toEqual([at('2027-02-27', 9)]);
});

test('a cutoff to come states the balance of today, and a past one that of its day', () => {
  const data = facts({
    cards: [card()],
    purchases: [purchase('tv', 300_000, 3, '2026-12-01'), purchase('late', 50_000, 1, '2027-01-02')],
  });
  const plan = planOf('card-cutoff', data, now);

  // December's billed the first of the television; what was bought in January was not there yet.
  expect(cutoffOf(plan.get('card-cutoff:nu:2026-12')).balance.pesos).toBe(200_000);
  expect(cutoffOf(plan.get('card-cutoff:nu:2027-01')).balance.pesos).toBe(250_000);
});

test('the installments of a cutoff make one notification with their sum', () => {
  const data = facts({
    cards: [card()],
    purchases: [purchase('a', 1_200_000, 12, '2026-12-20'), purchase('b', 100_000, 2, '2026-12-20')],
  });
  const january = planOf('card-payment', data, now).get('card-payment:nu:2027-01');

  expect(january?.reminders).toEqual([at('2027-01-22', 9), at('2027-01-25', 9)]);
  expect([paymentOf(january).amount.pesos, paymentOf(january).purchases]).toEqual([150_000, 2]);
});

test('without installments on the cutoff there is no payment notification, whatever the manual balance', () => {
  const data = facts({ cards: [card()], purchases: [purchase('old', 90_000, 1, '2026-05-01')] });

  expect(planOf('card-payment', data, now).size).toBe(0);
});

test('the last installment takes the rounding, so the three add up to the total', () => {
  const data = facts({ cards: [card()], purchases: [purchase('a', 100_000, 3, '2026-12-10')] });
  const amounts = [...planOf('card-payment', data, now).values()].map((item) => paymentOf(item).amount.pesos);

  expect(amounts).toEqual([33_333, 33_333, 33_334]);
});

test('two cutoffs due in the same month are two notifications', () => {
  const data = facts({
    cards: [card({ cutoffDay: 30, dueDay: 31 })],
    purchases: [purchase('a', 300_000, 3, '2027-02-01')],
  });
  const plan = planOf('card-payment', data, at('2027-03-01', 10));

  expect(plan.get('card-payment:nu:2027-02')?.eventOn).toEqual(at('2027-03-31'));
  expect(plan.get('card-payment:nu:2027-03')?.eventOn).toEqual(at('2027-03-31'));
});

test('a cutoff long before the window still counts when it is due inside it', () => {
  const data = facts({
    cards: [card({ cutoffDay: 16, dueDay: 15 })],
    purchases: [purchase('a', 90_000, 1, '2026-11-10')],
  });
  const plan = planOf('card-payment', data, at('2027-01-13', 10));

  expect(plan.get('card-payment:nu:2026-11')?.eventOn).toEqual(at('2026-12-15'));
});
