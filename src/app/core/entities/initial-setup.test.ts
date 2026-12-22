import { expect, test } from 'vitest';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { Tag } from '@src/app/core/entities/tag.ts';

const home = new Tag('home', 'Mi Casa', 'Residencia', 'home');
const profile = new UserProfile('Ana');
const alias = DatabaseAlias.default;
const water = new MonthlyService('agua', 'Agua', 'water_drop');

test('is created with tags and with or without services', () => {
  const setup = InitialSetup.create(profile, alias, [home], [water]);
  expect(setup.isOk && setup.data.tags).toEqual([home]);
  expect(setup.isOk && setup.data.profile.fullName).toBe('Ana');
  expect(setup.isOk && setup.data.alias.fileName).toBe('ewudget.db');
  expect(InitialSetup.create(profile, alias, [home], []).isOk).toBe(true);
});

test('needs no tag', () => {
  expect(InitialSetup.create(profile, alias, [], [water]).isOk).toBe(true);
});

test('rejects a blank name', () => {
  expect(InitialSetup.create(profile, alias, [new Tag('x', '  ', 'd', 'home')], []).isOk).toBe(false);
  expect(InitialSetup.create(profile, alias, [home], [new MonthlyService('x', '', 'star')]).isOk).toBe(false);
});

test('rejects a repeated id', () => {
  expect(InitialSetup.create(profile, alias, [home, home], []).isOk).toBe(false);
  expect(InitialSetup.create(profile, alias, [home], [water, water]).isOk).toBe(false);
});
