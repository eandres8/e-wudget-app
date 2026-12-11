import { expect, test } from 'vitest';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';

const valueOf = (raw: string) => {
  const alias = DatabaseAlias.create(raw);
  return alias.isOk ? alias.data.value : undefined;
};

test('trims and turns each run of spaces into one dash', () => {
  expect(valueOf('  Mi   Casa 2 ')).toBe('Mi-Casa-2');
});

test('exposes the file name with the extension', () => {
  const alias = DatabaseAlias.create('Mi Casa');
  expect(alias.isOk && alias.data.fileName).toBe('Mi-Casa.db');
  expect(DatabaseAlias.default.fileName).toBe('ewudget.db');
});

test('rejects an empty alias', () => {
  expect(DatabaseAlias.create('').isOk).toBe(false);
  expect(DatabaseAlias.create('   ').isOk).toBe(false);
});

test('counts the length before replacing spaces', () => {
  expect(DatabaseAlias.create('a'.repeat(50)).isOk).toBe(true);
  expect(DatabaseAlias.create('a'.repeat(51)).isOk).toBe(false);
  expect(DatabaseAlias.create(`${'a'.repeat(24)}      ${'b'.repeat(20)}`).isOk).toBe(true);
});

test('rejects accents, ñ, symbols and a typed dash', () => {
  for (const raw of ['año', 'Cuentas año', 'Casa!', 'Mi-Casa']) {
    expect(DatabaseAlias.create(raw).isOk, raw).toBe(false);
  }
});
