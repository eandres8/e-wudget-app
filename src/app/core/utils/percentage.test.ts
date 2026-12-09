import { expect, test } from 'vitest';

import { formatPercentage } from '@src/app/core/utils/percentage.ts';

test.each([
  [0.139449, '13,94 %'],
  [0.139450, '13,95 %'],
  [0.01, '1,00 %'],
  [0, '0,00 %'],
])('formats %s as %s', (ratio, text) => {
  expect(formatPercentage(ratio)).toBe(text);
});
