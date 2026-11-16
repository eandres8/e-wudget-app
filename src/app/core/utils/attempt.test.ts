import { expect, test } from 'vitest';
import { attempt } from '@src/app/core/utils/attempt.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

test('wraps a resolved value in an Ok', async () => {
  expect(await attempt(async () => 42)).toEqual(Result.ok(42));
});

test('captures a thrown Error in a Fail', async () => {
  const boom = new Error('boom');
  expect(await attempt(async () => { throw boom; })).toEqual(Result.fail(boom));
});

test('turns a thrown non-Error into an Error', async () => {
  const result = await attempt(async () => { throw 'plain text'; });
  expect(result.isOk ? undefined : result.error.message).toBe('plain text');
});
