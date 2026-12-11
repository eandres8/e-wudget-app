import { expect, test } from 'vitest';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { Group } from '@src/app/core/entities/group.ts';

const home = new Group('home', 'Mi Casa', 'Residencia', 'home');
const profile = new UserProfile('Ana');
const alias = DatabaseAlias.default;
const water = new MonthlyService('agua', 'Agua', 'water_drop');

test('is created from at least one group, with or without services', () => {
  const setup = InitialSetup.create(profile, alias, [home], [water]);
  expect(setup.isOk && setup.data.groups).toEqual([home]);
  expect(setup.isOk && setup.data.profile.fullName).toBe('Ana');
  expect(setup.isOk && setup.data.alias.fileName).toBe('ewudget.db');
  expect(InitialSetup.create(profile, alias, [home], []).isOk).toBe(true);
});

test('needs a group', () => {
  const setup = InitialSetup.create(profile, alias, [], [water]);
  expect(setup.isOk).toBe(false);
});

test('rejects a blank name', () => {
  expect(InitialSetup.create(profile, alias, [new Group('x', '  ', 'd', 'home')], []).isOk).toBe(false);
  expect(InitialSetup.create(profile, alias, [home], [new MonthlyService('x', '', 'star')]).isOk).toBe(false);
});

test('rejects a repeated id', () => {
  expect(InitialSetup.create(profile, alias, [home, home], []).isOk).toBe(false);
  expect(InitialSetup.create(profile, alias, [home], [water, water]).isOk).toBe(false);
});
