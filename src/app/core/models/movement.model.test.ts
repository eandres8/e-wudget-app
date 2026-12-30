import { expect, test } from 'vitest';

import { Money } from '@src/app/core/entities/money.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { movementInsert, tagsByMovement, toMovement } from '@src/app/core/models/movement.model.ts';
import { toTag } from '@src/app/core/models/tag.model.ts';

const movement = new Movement({
  id: 'm1',
  concept: 'Mercado',
  amount: Money.of(5_000),
  kind: 'expense',
  tags: [new Tag('comida', 'Comida', '', 'store'), new Tag('casa', 'Casa', '', 'home')],
  detail: 'semana',
  icon: 'cart',
  occurredAt: new Date(1_700_000_000_000),
});

test('a tag row becomes a tag, flagging the system\'s', () => {
  const row = { id: 'a', name: 'Casa', description: 'd', icon: 'home' };
  expect(toTag({ ...row, is_system: 0 }).isSystem).toBe(false);
  expect(toTag({ ...row, is_system: 1 }).isSystem).toBe(true);
});

test('stores a movement as one insert plus one link per tag, in order', () => {
  const [insert, ...links] = movementInsert(movement);

  expect(insert.sql).toContain('INSERT INTO movement');
  expect(insert.sql).not.toContain('group');
  expect(insert.params.slice(0, 3)).toEqual(['m1', 'Mercado', 5_000]);
  expect(links.map((link) => link.params)).toEqual([
    ['m1', 'comida', 0],
    ['m1', 'casa', 1],
  ]);
});

test('a movement without tags is a single statement', () => {
  const bare = Movement.register(
    { kind: 'expense', concept: 'Luz', amount: Money.of(1), category: { kind: 'expense', label: 'x', icon: 'bolt' } as never, tags: [] },
    'm2',
    new Date(1),
  );
  expect(movementInsert(bare)).toHaveLength(1);
});

test('a payment records the loan and the installment it paid', () => {
  const [insert] = movementInsert(movement, { loanId: 'l1', installmentNumber: 13 });
  expect(insert.params.slice(-2)).toEqual(['l1', 13]);
});

test('groups link rows by movement and orders each one by position', () => {
  const row = (movement_id: string, id: string, position: number) => ({
    movement_id,
    position,
    id,
    name: id,
    description: '',
    icon: 'home',
    is_system: 0,
  });
  const byMovement = tagsByMovement([row('m1', 'b', 1), row('m2', 'x', 0), row('m1', 'a', 0)]);

  expect(byMovement.get('m1')?.map((tag) => tag.id)).toEqual(['a', 'b']);
  expect(byMovement.get('m2')?.map((tag) => tag.id)).toEqual(['x']);
});

test('reads a movement row with the tags it is given, or none', () => {
  const model = {
    id: 'm1',
    concept: 'Mercado',
    amount: 5_000,
    kind: 'expense' as const,
    detail: 'semana',
    icon: 'cart',
    occurred_at: 1_700_000_000_000,
    service_id: null,
  };
  expect(toMovement(model).tags).toEqual([]);
  expect(toMovement(model, movement.tags).tags.map((tag) => tag.name)).toEqual(['Comida', 'Casa']);
});
