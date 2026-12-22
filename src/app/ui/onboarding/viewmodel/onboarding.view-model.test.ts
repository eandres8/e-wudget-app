import { Injector } from '@angular/core';
import { expect, test } from 'vitest';

import { MockSetupRepository } from '@src/app/core/repositories/setup/mock-setup.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { OnboardingViewModel } from '@src/app/ui/onboarding/viewmodel/onboarding.view-model.ts';

const create = () => {
  const repository = new MockSetupRepository();
  const injector = Injector.create({
    providers: [
      { provide: SetupRepository, useValue: repository },
      SetupService,
      OnboardingViewModel,
    ],
  });
  return { vm: injector.get(OnboardingViewModel), repository };
};

test('an empty name stops the welcome', async () => {
  const { vm } = create();
  vm.databaseAlias.set('Mi Casa');
  await vm.next();
  expect(vm.error()).toBe('Escribe tu nombre o alias');
  expect(vm.step()).toBe(1);
});

test('a name over 50 characters stops the welcome', async () => {
  const { vm } = create();
  vm.userName.set('a'.repeat(51));
  vm.databaseAlias.set('Mi Casa');
  await vm.next();
  expect(vm.error()).toBe('Tu nombre admite máximo 50 caracteres');
  expect(vm.step()).toBe(1);
});

test('an empty, long or invalid alias stops the welcome', async () => {
  const { vm } = create();
  vm.userName.set('Ana');

  await vm.next();
  expect(vm.error()).toBe('Escribe un nombre para la base de datos');

  vm.databaseAlias.set('a'.repeat(51));
  await vm.next();
  expect(vm.error()).toBe('El nombre de la base admite máximo 50 caracteres');

  vm.databaseAlias.set('Casa!');
  await vm.next();
  expect(vm.error()).toBe('Solo se permiten letras sin tilde ni ñ, números y espacios');
  expect(vm.step()).toBe(1);
});

test('walks forward and back without losing what was typed or marked', async () => {
  const { vm } = create();
  vm.userName.set('Ana');
  vm.databaseAlias.set('  Mi   Casa 2 ');

  await vm.next();
  expect([vm.step(), vm.primaryLabel(), vm.backLabel()]).toEqual([
    2,
    'Continuar a Servicios',
    'Volver a Bienvenida',
  ]);
  vm.toggleTag('casa');

  await vm.next();
  expect([vm.step(), vm.primaryLabel(), vm.backLabel()]).toEqual([
    3,
    'Comenzar a Usar E-Wudget',
    'Volver a Etiquetas',
  ]);

  vm.back();
  expect(vm.step()).toBe(2);
  expect(vm.selectedTagIds().has('casa')).toBe(false);
  vm.back();
  expect([vm.step(), vm.userName(), vm.databaseAlias(), vm.backLabel()]).toEqual([
    1,
    'Ana',
    '  Mi   Casa 2 ',
    '',
  ]);
});

test('finishing stores the profile and the normalised alias', async () => {
  const { vm, repository } = create();
  let completed = false;
  vm.onCompleted = () => (completed = true);
  vm.userName.set(' Ana ');
  vm.databaseAlias.set('  Mi   Casa 2 ');

  await vm.next();
  await vm.next();
  await vm.next();

  expect(completed).toBe(true);
  expect(repository.saved?.profile.fullName).toBe('Ana');
  expect(repository.saved?.alias.fileName).toBe('Mi-Casa-2.db');
});

test('the tags step lets the user go on with every tag unmarked', async () => {
  const { vm, repository } = create();
  let completed = false;
  vm.onCompleted = () => (completed = true);
  vm.userName.set('Ana');
  vm.databaseAlias.set('Mi Casa');
  await vm.next();

  for (const id of ['familia', 'comida', 'casa']) vm.toggleTag(id);
  await vm.next();
  expect([vm.step(), vm.error()]).toEqual([3, '']);

  await vm.next();
  expect(completed).toBe(true);
  expect(repository.saved?.tags).toEqual([]);
});

test('starts with Familia, Comida and Casa marked, and the three system tags only to show', () => {
  const { vm } = create();
  expect([...vm.selectedTagIds()]).toEqual(['familia', 'comida', 'casa']);
  expect(vm.systemTags.map((tag) => tag.name)).toEqual(['Préstamos', 'Tarjeta de Crédito', 'Cuota']);
});

test.each(['Préstamos', 'prestamos', 'CUOTA', 'Tarjeta de credito'])('does not add the reserved tag "%s"', (name) => {
  const { vm } = create();
  vm.addTag(name);
  expect(vm.tags().map((tag) => tag.name)).toEqual(['Familia', 'Comida', 'Casa']);
  expect(vm.error()).toBe('Ese nombre está reservado para las etiquetas del sistema');
});

test('adds a typed tag marked, and marks the existing one instead of repeating it', () => {
  const { vm } = create();
  vm.addTag('Ahorro');
  expect(vm.selectedTagIds().has('custom-ahorro')).toBe(true);

  vm.toggleTag('comida');
  vm.addTag('comida');
  expect(vm.tags().filter((tag) => tag.name === 'Comida')).toHaveLength(1);
  expect(vm.selectedTagIds().has('comida')).toBe(true);
});
