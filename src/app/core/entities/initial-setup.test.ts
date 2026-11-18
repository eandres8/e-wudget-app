import { expect, test } from 'vitest';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { Group } from '@src/app/core/entities/group.ts';

const home = new Group('home', 'Mi Casa', 'Residencia', 'home');
const water = new MonthlyService('agua', 'Agua', 'water_drop');

test('is created from at least one group, with or without services', () => {
  const setup = InitialSetup.create([home], [water]);
  expect(setup.isOk && setup.data.groups).toEqual([home]);
  expect(InitialSetup.create([home], []).isOk).toBe(true);
});

test('needs a group', () => {
  const setup = InitialSetup.create([], [water]);
  expect(setup.isOk).toBe(false);
});

test('rejects a blank name', () => {
  expect(InitialSetup.create([new Group('x', '  ', 'd', 'home')], []).isOk).toBe(false);
  expect(InitialSetup.create([home], [new MonthlyService('x', '', 'star')]).isOk).toBe(false);
});

test('rejects a repeated id', () => {
  expect(InitialSetup.create([home, home], []).isOk).toBe(false);
  expect(InitialSetup.create([home], [water, water]).isOk).toBe(false);
});
