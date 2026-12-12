import { describe, expect, test } from 'vitest';
import { groupThousands, stripToDigits } from '@src/app/core/utils/mask/mask.ts';

describe('stripToDigits', () => {
  test.each([
    ['12a$-3', '123'],
    ['0012', '12'],
    ['$ 1.200.000,50', '1200000'],
    ['', ''],
    ['1.200.00', '120000'],
    ['abc', ''],
    ['0', ''],
    ['1234567890123', '123456789012'],
  ])('%j gives %j', (text, digits) => {
    expect(stripToDigits(text)).toBe(digits);
  });
});

describe('groupThousands', () => {
  test.each([
    ['', ''],
    ['123', '123'],
    ['1200', '1.200'],
    ['13580000', '13.580.000'],
    ['123456789012', '123.456.789.012'],
    ['120000', '120.000'],
  ])('%j gives %j', (digits, grouped) => {
    expect(groupThousands(digits)).toBe(grouped);
  });
});
