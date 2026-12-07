import { expect, test } from 'vitest';

import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';

test('bump increments the value', () => {
  const generation = new DatabaseGeneration();
  expect(generation.value()).toBe(0);
  generation.bump();
  expect(generation.value()).toBe(1);
});
