import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';

import { MockTagRepository } from '@src/app/core/repositories/tag/mock-tag.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { MockServiceRepository } from '@src/app/core/repositories/service/mock-service.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

let catalog: CatalogService;
let injector: Injector;
beforeEach(() => {
  injector = Injector.create({
    providers: [
      { provide: TagRepository, useClass: MockTagRepository },
      { provide: ServiceRepository, useClass: MockServiceRepository },
    ],
  });
  catalog = runInInjectionContext(injector, () => new CatalogService());
});

/** The names of the user's own tags. */
const names = async () => {
  const tags = await catalog.tags();
  return tags.isOk ? tags.data.filter((tag) => !tag.isSystem).map((tag) => tag.name) : [];
};

test('lists the system tags with the user\'s', async () => {
  const tags = await catalog.tags();
  expect(tags.isOk && tags.data.filter((tag) => tag.isSystem).map((tag) => tag.name)).toEqual([
    'Préstamos',
    'Tarjeta de Crédito',
    'Cuota',
  ]);
});

test('adds a tag with an id of its own', async () => {
  const saved = await catalog.saveTag({ name: '  Finca ', icon: 'cottage' });

  expect(saved.isOk && saved.data.id).toBe('custom-finca');
  expect(await names()).toContain('Finca');
});

test('edits a tag keeping its id and description', async () => {
  const saved = await catalog.saveTag({ id: 'family', name: 'Familia Extensa', icon: 'store' });

  expect(saved.isOk && saved.data).toMatchObject({
    id: 'family',
    name: 'Familia Extensa',
    description: 'Casa Padres',
    icon: 'store',
  });
  expect(await names()).not.toContain('Familia');
});

test('refuses a blank name, a repeated name and a tag that is gone', async () => {
  const blank = await catalog.saveTag({ name: '   ', icon: 'home' });
  const repeated = await catalog.saveTag({ name: 'mi casa', icon: 'home' });
  const gone = await catalog.saveTag({ id: 'nope', name: 'Otro', icon: 'home' });

  expect(!blank.isOk && blank.error.message).toBe('Ingresa un nombre');
  expect(!repeated.isOk && repeated.error.message).toBe('Ya existe una etiqueta con ese nombre');
  expect(!gone.isOk && gone.error.message).toBe('La etiqueta ya no existe');
});

test('removes any tag of the user\'s, the last one included', async () => {
  expect((await catalog.removeTag('home')).isOk).toBe(true);
  expect((await catalog.removeTag('family')).isOk).toBe(true);
  expect((await catalog.removeTag('rental')).isOk).toBe(true);
  expect(await names()).toEqual([]);
});

test('refuses to edit or delete a system tag', async () => {
  const edited = await catalog.saveTag({ id: 'system-loan', name: 'Deudas', icon: 'home' });
  const removed = await catalog.removeTag('system-loan');

  expect(edited.isOk).toBe(false);
  expect(!removed.isOk && removed.error.message).toBe('Las etiquetas del sistema no se pueden borrar');
  const tags = await catalog.tags();
  expect(tags.isOk && tags.data.some((tag) => tag.id === 'system-loan' && tag.name === 'Préstamos')).toBe(true);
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

test.each(['prestamos', 'Préstamos', ' PRÉSTAMOS ', 'cuota', 'Tarjeta de credito'])(
  'refuses the reserved name "%s"',
  async (name) => {
    const added = await catalog.saveTag({ name, icon: 'home' });
    const renamed = await catalog.saveTag({ id: 'family', name, icon: 'home' });

    expect(!added.isOk && added.error.message).toBe(
      'Ese nombre está reservado para las etiquetas del sistema',
    );
    expect(renamed.isOk).toBe(false);
    expect(await names()).toEqual(['Mi Casa', 'Familia', 'Arriendo']);
  },
);

test('the revision goes up with each change stored', async () => {
  await catalog.saveService({ name: 'Telefonía', icon: 'call' });
  expect(catalog.revision()).toBe(1);
  await catalog.saveService({ id: 'agua', name: 'Acueducto', icon: 'water_drop' });
  await catalog.removeService('agua');
  await catalog.saveTag({ name: 'Finca', icon: 'cottage' });
  await catalog.removeTag('custom-finca');

  expect(catalog.revision()).toBe(5);
});

test('the revision stays when a change is refused or cannot be stored', async () => {
  const services = injector.get(ServiceRepository);
  vi.spyOn(services, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  vi.spyOn(services, 'remove').mockResolvedValue(Result.fail(new Error('disk')));

  await catalog.saveService({ name: '', icon: 'call' });
  await catalog.saveService({ name: 'Telefonía', icon: 'call' });
  await catalog.removeService('agua');

  expect(catalog.revision()).toBe(0);
});
