import { expect, test } from 'vitest';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { Place } from '@src/app/core/entities/place.ts';

const home = new Place('home', 'Mi Casa', 'Residencia', 'home');
const water = new MonthlyService('agua', 'Agua', 'water_drop');

test('is created from at least one place, with or without services', () => {
  const setup = InitialSetup.create([home], [water]);
  expect(setup.isOk && setup.data.places).toEqual([home]);
  expect(InitialSetup.create([home], []).isOk).toBe(true);
});

test('needs a place', () => {
  const setup = InitialSetup.create([], [water]);
  expect(setup.isOk).toBe(false);
});

test('rejects a blank name', () => {
  expect(InitialSetup.create([new Place('x', '  ', 'd', 'home')], []).isOk).toBe(false);
  expect(InitialSetup.create([home], [new MonthlyService('x', '', 'star')]).isOk).toBe(false);
});

test('rejects a repeated id', () => {
  expect(InitialSetup.create([home, home], []).isOk).toBe(false);
  expect(InitialSetup.create([home], [water, water]).isOk).toBe(false);
});
