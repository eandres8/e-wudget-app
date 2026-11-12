import { expect, test } from 'vitest';
import { Money } from './money.ts';
import { Movement, type MovementProps } from './movement.ts';

const base: MovementProps = {
  id: 'mv',
  concept: 'Pago Arriendo',
  amount: Money.of(850_000),
  kind: 'expense',
  place: 'Casa Familia',
  detail: 'Servicios fijos',
  icon: 'arrow_outward',
  occurredAt: new Date(2026, 10, 11, 11, 30),
};

test('an expense is signed negative and an income positive', () => {
  expect(new Movement(base).signedAmount.format({ signed: true })).toBe('-$850,000');
  expect(new Movement({ ...base, kind: 'income' }).signedAmount.format({ signed: true })).toBe(
    '+$850,000',
  );
});

test('rejects an amount that is not positive', () => {
  expect(() => new Movement({ ...base, amount: Money.zero })).toThrow();
});

test('describes when it happened relative to today', () => {
  const now = new Date(2026, 10, 11, 18, 0);
  expect(new Movement(base).describeWhen(now)).toBe('Hoy, 11:30 am');
  expect(new Movement({ ...base, occurredAt: new Date(2026, 10, 10, 20, 5) }).describeWhen(now)).toBe(
    'Ayer, 8:05 pm',
  );
  expect(new Movement({ ...base, occurredAt: new Date(2026, 10, 8, 9, 0) }).describeWhen(now)).toBe(
    '08 Nov',
  );
});
