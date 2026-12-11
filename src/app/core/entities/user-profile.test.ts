import { expect, test } from 'vitest';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';

test('trims the name', () => {
  const profile = UserProfile.create('  Ana ');
  expect(profile.isOk && profile.data.fullName).toBe('Ana');
});

test('needs a name', () => {
  expect(UserProfile.create('').isOk).toBe(false);
  expect(UserProfile.create('   ').isOk).toBe(false);
});

test('accepts 50 characters and rejects 51', () => {
  expect(UserProfile.create('a'.repeat(50)).isOk).toBe(true);
  expect(UserProfile.create('a'.repeat(51)).isOk).toBe(false);
});
