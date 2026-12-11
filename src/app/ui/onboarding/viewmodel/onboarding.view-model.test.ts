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
  vm.toggleGroup('mi-casa');

  await vm.next();
  expect([vm.step(), vm.primaryLabel(), vm.backLabel()]).toEqual([
    3,
    'Comenzar a Usar E-Wudget',
    'Volver a Grupos',
  ]);

  vm.back();
  expect(vm.step()).toBe(2);
  expect(vm.selectedGroupIds().has('mi-casa')).toBe(false);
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
