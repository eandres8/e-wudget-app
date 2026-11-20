import { expect, test } from 'vitest';

import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';

const withSize = (sizeBytes: number) => new DatabaseInfo('ewudget.db', sizeBytes, 3, 5, 24, 4);

test('reads a size under a megabyte in KB, never below 1 KB', () => {
  expect(withSize(151_552).sizeLabel).toBe('148 KB');
  expect(withSize(0).sizeLabel).toBe('1 KB');
});

test('reads a size from a megabyte up in MB', () => {
  expect(withSize(1_572_864).sizeLabel).toBe('1.5 MB');
});
