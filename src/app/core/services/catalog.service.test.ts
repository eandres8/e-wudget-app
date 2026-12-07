import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';

import { Group } from '@src/app/core/entities/group.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { MockGroupRepository } from '@src/app/core/repositories/group/mock-group.repository.ts';
import { MockServiceRepository } from '@src/app/core/repositories/service/mock-service.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';

let catalog: CatalogService;
let groups: GroupRepository;
beforeEach(() => {
  const injector = Injector.create({
    providers: [
      { provide: GroupRepository, useClass: MockGroupRepository },
      { provide: ServiceRepository, useClass: MockServiceRepository },
    ],
  });
  catalog = runInInjectionContext(injector, () => new CatalogService());
  groups = injector.get(GroupRepository);
});

const names = async () => {
  const groups = await catalog.groups();
  return groups.isOk ? groups.data.map((group) => group.name) : [];
};

test('adds a group with an id of its own', async () => {
  const saved = await catalog.saveGroup({ name: '  Finca ', icon: 'cottage' });

  expect(saved.isOk && saved.data.id).toBe('custom-finca');
  expect(await names()).toContain('Finca');
});

test('edits a group keeping its id and description', async () => {
  const saved = await catalog.saveGroup({ id: 'family', name: 'Familia Extensa', icon: 'store' });

  expect(saved.isOk && saved.data).toMatchObject({
    id: 'family',
    name: 'Familia Extensa',
    description: 'Casa Padres',
    icon: 'store',
  });
  expect(await names()).not.toContain('Familia');
});

test('refuses a blank name, a repeated name and a group that is gone', async () => {
  const blank = await catalog.saveGroup({ name: '   ', icon: 'home' });
  const repeated = await catalog.saveGroup({ name: 'mi casa', icon: 'home' });
  const gone = await catalog.saveGroup({ id: 'nope', name: 'Otro', icon: 'home' });

  expect(!blank.isOk && blank.error.message).toBe('Ingresa un nombre');
  expect(!repeated.isOk && repeated.error.message).toBe('Ya existe un grupo con ese nombre');
  expect(!gone.isOk && gone.error.message).toBe('El grupo ya no existe');
});

test('removes a group, but never the last one', async () => {
  expect((await catalog.removeGroup('home')).isOk).toBe(true);
  expect((await catalog.removeGroup('family')).isOk).toBe(true);

  const last = await catalog.removeGroup('rental');
  expect(!last.isOk && last.error.message).toBe('Debes conservar al menos un grupo');
  expect(await names()).toEqual(['Arriendo']);
});

test('adds, edits and removes a service', async () => {
  const added = await catalog.saveService({ name: 'Streaming', icon: 'wifi' });
  expect(added.isOk && added.data.id).toBe('custom-streaming');

  await catalog.saveService({ id: 'agua', name: 'Acueducto', icon: 'water_drop' });
  await catalog.removeService('luz');

  const services = await catalog.services();
  expect(services.isOk && services.data.map((service) => service.name)).toEqual([
    'Acueducto',
    'Internet',
    'Streaming',
  ]);
});

test.each(['prestamo', 'Préstamo', ' PRÉSTAMO '])('refuses the reserved name "%s"', async (name) => {
  const added = await catalog.saveGroup({ name, icon: 'home' });
  const renamed = await catalog.saveGroup({ id: 'family', name, icon: 'home' });

  expect(!added.isOk && added.error.message).toBe('Ese nombre está reservado para los préstamos');
  expect(renamed.isOk).toBe(false);
  expect(await names()).toEqual(['Mi Casa', 'Familia', 'Arriendo']);
});

test('a group that already had the reserved name can be saved without renaming it', async () => {
  await groups.add(new Group('old', 'Préstamo', 'Grupo personalizado', 'home'));

  const saved = await catalog.saveGroup({ id: 'old', name: 'Préstamo', icon: 'store' });

  expect(saved.isOk && saved.data.icon).toBe('store');
});
