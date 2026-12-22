import { expect, test } from 'vitest';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Tag } from '@src/app/core/entities/tag.ts';

const movement = (kind: 'income' | 'expense', ...tagIds: string[]) =>
  new Movement({
    id: 'mv',
    concept: 'Concepto',
    amount: Money.of(1_000),
    kind,
    tags: tagIds.map((id) => new Tag(id, id, '', 'home')),
    detail: 'Detalle',
    icon: 'bolt',
    occurredAt: moment({ year: 2026, month: 11, day: 3 }),
  });

test('none keeps everything and has no active criteria', () => {
  expect(MovementFilter.none.activeCount).toBe(0);
  expect(MovementFilter.none.matches(movement('expense', 'casa'))).toBe(true);
  expect(MovementFilter.none.matches(movement('expense'))).toBe(true);
});

test('counts the tags as a single criterion, however many are chosen', () => {
  expect(MovementFilter.none.withKind('income').activeCount).toBe(1);
  expect(MovementFilter.none.withTags(['casa']).activeCount).toBe(1);
  expect(MovementFilter.none.withTags(['casa', 'comida']).activeCount).toBe(1);
  expect(MovementFilter.none.withKind('expense').withTags(['casa', 'comida']).activeCount).toBe(2);
});

test('matches by kind, by tags, or both', () => {
  const incomes = MovementFilter.none.withKind('income');
  expect(incomes.matches(movement('income', 'casa'))).toBe(true);
  expect(incomes.matches(movement('expense', 'casa'))).toBe(false);

  const both = incomes.withTags(['apto']);
  expect(both.matches(movement('income', 'apto'))).toBe(true);
  expect(both.matches(movement('income', 'casa'))).toBe(false);
  expect(both.matches(movement('income'))).toBe(false);
});

test('with several tags a movement passes if it has any of them', () => {
  const filter = MovementFilter.none.withTags(['comida', 'casa']);
  expect(filter.matches(movement('expense', 'comida'))).toBe(true);
  expect(filter.matches(movement('expense', 'familia', 'casa'))).toBe(true);
  expect(filter.matches(movement('expense', 'familia'))).toBe(false);
});

test('is compared by value, whatever the order of the tags', () => {
  expect(MovementFilter.none.withKind('income').equals(new MovementFilter('income', []))).toBe(true);
  expect(MovementFilter.none.equals(MovementFilter.none.withKind('income'))).toBe(false);
  expect(MovementFilter.none.withTags(['a', 'b']).equals(MovementFilter.none.withTags(['b', 'a']))).toBe(true);
  expect(MovementFilter.none.withTags(['a']).equals(MovementFilter.none.withTags(['a', 'b']))).toBe(false);
});
