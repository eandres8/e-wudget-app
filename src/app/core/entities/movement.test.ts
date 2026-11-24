import { describe, expect, test } from 'vitest';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import { Group } from '@src/app/core/entities/group.ts';

const base: MovementProps = {
  id: 'mv',
  concept: 'Pago Arriendo',
  amount: Money.of(850_000),
  kind: 'expense',
  group: 'Casa Familia',
  detail: 'Servicios fijos',
  icon: 'arrow_outward',
  occurredAt: moment({ year: 2026, month: 11, day: 11, hours: 11, minutes: 30 }),
};

test('an expense is signed negative and an income positive', () => {
  expect(new Movement(base).signedAmount.format({ signed: true })).toBe('-$850.000');
  expect(new Movement({ ...base, kind: 'income' }).signedAmount.format({ signed: true })).toBe(
    '+$850.000',
  );
});

test('rejects an amount that is not positive', () => {
  expect(() => new Movement({ ...base, amount: Money.zero })).toThrow();
});

test('describes when it happened relative to today', () => {
  const now = moment({ year: 2026, month: 11, day: 11, hours: 18, minutes: 0 });
  expect(new Movement(base).describeWhen(now)).toBe('Hoy, 11:30 am');
  expect(new Movement({ ...base, occurredAt: moment({ year: 2026, month: 11, day: 10, hours: 20, minutes: 5 }) }).describeWhen(now)).toBe(
    'Ayer, 8:05 pm',
  );
  expect(new Movement({ ...base, occurredAt: moment({ year: 2026, month: 11, day: 8, hours: 9, minutes: 0 }) }).describeWhen(now)).toBe(
    '08 Nov',
  );
});

describe('Movement.register', () => {
  const at = moment({ year: 2026, month: 11, day: 11, hours: 11, minutes: 30 });
  const group = new Group('home', 'Mi Casa', 'Residencia', 'home');
  const [housing] = categoriesOf('expense');
  const [salary] = categoriesOf('income');
  const registration = { kind: 'expense', concept: ' Luz ', amount: Money.of(1000), category: housing, group } as const;

  test('derives group, icon and detail from the choices made', () => {
    const movement = Movement.register(registration, 'mv-9', at);
    expect(movement.concept).toBe('Luz');
    expect(movement.group).toBe('Mi Casa');
    expect(movement.icon).toBe(housing.icon);
    expect(movement.detail).toBe(housing.label);
    expect(Movement.register({ ...registration, detail: 'Enel' }, 'mv-9', at).detail).toBe('Enel');
  });

  test('rejects a blank concept or a category of the other kind', () => {
    expect(() => Movement.register({ ...registration, concept: ' ' }, 'mv', at)).toThrow();
    expect(() => Movement.register({ ...registration, category: salary }, 'mv', at)).toThrow();
  });
});
