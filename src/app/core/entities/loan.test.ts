import { expect, test } from 'vitest';

import { Loan, type LoanTerms } from '@src/app/core/entities/loan.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { fromIsoDate, toIsoDate } from '@src/app/core/utils/calendar.ts';

const today = fromIsoDate('2026-12-07');

const terms = (changes: Partial<LoanTerms> = {}): LoanTerms => ({
  bank: 'Bancolombia',
  label: '',
  pending: Money.of(14_200_000),
  installment: Money.of(620_000),
  dueDay: 12,
  nextInstallment: 13,
  origin: { principal: Money.of(20_000_000), term: 40 },
  ...changes,
});

const register = (changes: Partial<LoanTerms> = {}, at = today): Loan => {
  const loan = Loan.register(terms(changes), 'l1', at);
  if (!loan.isOk) throw loan.error;
  return loan.data;
};

const paid = (loan: Loan, balance = 1000): Loan => {
  const result = loan.pay(Money.of(balance));
  if (!result.isOk) throw result.error;
  return result.data.loan;
};

const closed = (loan: Loan): Loan => {
  const result = loan.close(today);
  if (!result.isOk) throw result.error;
  return result.data;
};

test.each([
  [12, '2026-12-12'],
  [5, '2027-01-05'],
  [7, '2026-12-07'],
])('with due day %s the first installment is due on %s', (dueDay, due) => {
  expect(toIsoDate(register({ dueDay }).nextDueOn)).toBe(due);
});

test('the 31st survives a short month', () => {
  const january = register({ dueDay: 31 }, fromIsoDate('2027-01-10'));
  const february = paid(january);
  const march = paid(february);

  expect([january, february, march].map((loan) => toIsoDate(loan.nextDueOn))).toEqual([
    '2027-01-31',
    '2027-02-28',
    '2027-03-31',
  ]);
});

test('paying advances the installment and keeps the stated balance', () => {
  const result = register().pay(Money.of(13_700_000));

  expect(result.isOk && result.data.installmentNumber).toBe(13);
  expect(result.isOk && result.data.amount.pesos).toBe(620_000);
  expect(result.isOk && result.data.loan.pending.pesos).toBe(13_700_000);
  expect(result.isOk && result.data.loan.nextInstallment).toBe(14);
});

test.each([
  ['2026-12-13', 'overdue'],
  ['2026-12-12', 'pending'],
  ['2026-12-01', 'pending'],
  ['2026-11-30', 'current'],
])('on %s a loan due on 12 Dec is %s', (date, status) => {
  expect(register().statusOn(fromIsoDate(date))).toBe(status);
});

test('with two installments past due, paying one leaves it overdue', () => {
  const loan = register({}, fromIsoDate('2026-10-01'));

  expect(paid(loan).statusOn(today)).toBe('overdue');
});

test('a balance of zero leaves no pending installment and is up to date', () => {
  const loan = paid(register(), 0);

  expect(loan.hasPendingInstallment).toBe(false);
  expect(loan.statusOn(fromIsoDate('2030-01-01'))).toBe('current');
  expect(loan.pay(Money.zero).isOk).toBe(false);
});

test('refuses a negative balance', () => {
  expect(register().pay(Money.of(-1)).isOk).toBe(false);
});

test('a closed loan takes no payments, edits or second close, and keeps its balance', () => {
  const loan = closed(register({ pending: Money.of(2_600_000) }));

  expect(loan.statusOn(today)).toBe('closed');
  expect(loan.pending.pesos).toBe(2_600_000);
  expect(loan.hasPendingInstallment).toBe(false);
  expect(loan.pay(Money.zero).isOk).toBe(false);
  expect(loan.edit(terms()).isOk).toBe(false);
  expect(loan.close(today).isOk).toBe(false);
});

test('changing the due day moves the installment within its month', () => {
  const loan = register({ dueDay: 5 }, fromIsoDate('2026-12-01'));

  const edited = loan.edit(terms({ dueDay: 20 }));

  expect(edited.isOk && toIsoDate(edited.data.nextDueOn)).toBe('2026-12-20');
});

test('the next installment must come after the last one paid', () => {
  expect(register().edit(terms({ nextInstallment: 12 }), 12).isOk).toBe(false);
  expect(register().edit(terms({ nextInstallment: 13 }), 12).isOk).toBe(true);
});

test('editing admits a balance of zero, registering does not', () => {
  expect(register().edit(terms({ pending: Money.zero })).isOk).toBe(true);
  expect(Loan.register(terms({ pending: Money.zero }), 'l1', today).isOk).toBe(false);
});

test.each([
  [{ bank: '  ' }],
  [{ installment: Money.zero }],
  [{ dueDay: 0 }],
  [{ dueDay: 32 }],
  [{ nextInstallment: 0 }],
])('refuses %o', (changes) => {
  expect(Loan.register(terms(changes), 'l1', today).isOk).toBe(false);
  expect(register().edit(terms(changes)).isOk).toBe(false);
});

const unknownOrigin = () => new Loan({ ...terms({ origin: undefined }), id: 'l1', nextDueOn: today, createdAt: today });

test('registering asks for the disbursed value and the term', () => {
  const result = Loan.register(terms({ origin: undefined }), 'l1', today);

  expect(!result.isOk && result.error.message).toBe('Ingresa el valor desembolsado y el plazo');
});

test('a loan without origin can stay so when edited, or be completed', () => {
  expect(unknownOrigin().edit(terms({ origin: undefined })).isOk).toBe(true);
  const completed = unknownOrigin().edit(terms());
  expect(completed.isOk && completed.data.origin?.term).toBe(40);
});

test('the origin cannot be removed once known', () => {
  expect(register().edit(terms({ origin: undefined })).isOk).toBe(false);
});

test('refuses an installment that does not cover the disbursed value', () => {
  const changes = { origin: { principal: Money.of(20_000_000), term: 12 } };

  expect(Loan.register(terms(changes), 'l1', today).isOk).toBe(false);
  expect(register().edit(terms(changes)).isOk).toBe(false);
});

test('projects an open loan with an origin, following its balance', () => {
  expect(register().projection()?.outlook?.installments).toBe(27);
  expect(paid(register(), 0).projection()?.outlook?.installments).toBe(0);
});

test('a closed loan, or one without origin, has no projection', () => {
  expect(closed(register()).projection()).toBeUndefined();
  expect(unknownOrigin().projection()).toBeUndefined();
});
