import { expect, test } from 'vitest';

import {
  CARD_TAG,
  INSTALLMENT_TAG,
  LOAN_TAG,
  MAX_MOVEMENT_TAGS,
  isReservedTagName,
  systemTags,
} from '@src/app/core/constants/system-tags.ts';

test('the three system tags are flagged as the system\'s', () => {
  expect(systemTags.map((tag) => tag.name)).toEqual(['Préstamos', 'Tarjeta de Crédito', 'Cuota']);
  expect(systemTags.every((tag) => tag.isSystem)).toBe(true);
  expect([LOAN_TAG.id, CARD_TAG.id, INSTALLMENT_TAG.id]).toEqual([
    'system-loan',
    'system-card',
    'system-installment',
  ]);
});

test.each(['prestamos', 'Préstamos', 'Tarjeta de credito', 'CUOTA', '  cuota '])(
  '"%s" is reserved',
  (name) => {
    expect(isReservedTagName(name)).toBe(true);
  },
);

test.each(['Casa', 'Comida', 'Cuotas', 'Préstamo', ''])('"%s" is free', (name) => {
  expect(isReservedTagName(name)).toBe(false);
});

test('a movement carries up to three tags', () => {
  expect(MAX_MOVEMENT_TAGS).toBe(3);
});
