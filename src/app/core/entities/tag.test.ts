import { expect, test } from 'vitest';

import { Tag } from '@src/app/core/entities/tag.ts';

test('a tag the user types in is trimmed and is not a system tag', () => {
  const result = Tag.create('t1', '  Comida ', 'Mercado', 'store');
  expect(result.isOk && result.data.name).toBe('Comida');
  expect(result.isOk && result.data.isSystem).toBe(false);
});

test.each(['', '   '])('rejects the name "%s"', (name) => {
  const result = Tag.create('t1', name, '', 'store');
  expect(result.isOk).toBe(false);
  expect(!result.isOk && result.error.message).toBe('Ingresa un nombre');
});

test('two tags are the same when their ids are', () => {
  expect(new Tag('a', 'Casa', '', 'home').equals(new Tag('a', 'Hogar', '', 'store'))).toBe(true);
  expect(new Tag('a', 'Casa', '', 'home').equals(new Tag('b', 'Casa', '', 'home'))).toBe(false);
});
