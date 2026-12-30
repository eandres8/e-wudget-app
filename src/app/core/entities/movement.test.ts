import { describe, expect, test } from 'vitest';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { Movement, type MovementProps } from '@src/app/core/entities/movement.ts';
import { Tag } from '@src/app/core/entities/tag.ts';

const base: MovementProps = {
  id: 'mv',
  concept: 'Pago Arriendo',
  amount: Money.of(850_000),
  kind: 'expense',
  tags: [],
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
  const tag = (id: string) => new Tag(id, id, '', 'home');
  const [housing] = categoriesOf('expense');
  const [salary] = categoriesOf('income');
  const registration = { kind: 'expense', concept: ' Luz ', amount: Money.of(1000), category: housing, tags: [] } as const;

  test('derives icon and detail from the choices made', () => {
    const movement = Movement.register(registration, 'mv-9', at);
    expect(movement.concept).toBe('Luz');
    expect(movement.tags).toEqual([]);
    expect(movement.icon).toBe(housing.icon);
    expect(movement.detail).toBe(housing.label);
    expect(Movement.register({ ...registration, detail: 'Enel' }, 'mv-9', at).detail).toBe('Enel');
  });

  test('links the service it pays and takes its name as the detail', () => {
    const service = new MonthlyService('luz', 'Luz / Energía', 'bolt');
    const movement = Movement.register({ ...registration, service }, 'mv', at);
    expect(movement.serviceId).toBe('luz');
    expect(movement.detail).toBe('Luz / Energía');
    expect(Movement.register({ ...registration, service, detail: 'Enel' }, 'mv', at).detail).toBe('Enel');
    expect(Movement.register(registration, 'mv', at).serviceId).toBeUndefined();
  });

  test('rejects an income that pays a service', () => {
    const service = new MonthlyService('luz', 'Luz / Energía', 'bolt');
    const income = { ...registration, kind: 'income', category: salary } as const;
    expect(() => Movement.register({ ...income, service }, 'mv', at)).toThrow('Un ingreso no puede pagar un servicio');
    expect(() => Movement.register(income, 'mv', at)).not.toThrow();
  });

  test('rejects a blank concept or a category of the other kind', () => {
    expect(() => Movement.register({ ...registration, concept: ' ' }, 'mv', at)).toThrow();
    expect(() => Movement.register({ ...registration, category: salary }, 'mv', at)).toThrow();
  });

  test.each([0, 1, 3])('accepts %i tags, in the order given', (count) => {
    const tags = ['a', 'b', 'c'].slice(0, count).map(tag);
    expect(Movement.register({ ...registration, tags }, 'mv', at).tags).toEqual(tags);
  });

  test('rejects a fourth tag', () => {
    const tags = ['a', 'b', 'c', 'd'].map(tag);
    expect(() => Movement.register({ ...registration, tags }, 'mv', at)).toThrow();
  });

  test('rejects a repeated tag', () => {
    expect(() => Movement.register({ ...registration, tags: [tag('a'), tag('a')] }, 'mv', at)).toThrow();
  });
});
