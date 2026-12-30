import { Injector } from '@angular/core';
import { beforeEach, expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { RegisterMovementViewModel } from '@src/app/ui/dashboard/viewmodel/register-movement.view-model.ts';

const HINT = 'Elige el servicio para estimar su próximo pago';

let injector: Injector;
let vm: RegisterMovementViewModel;

const labels = () => vm.serviceOptions().map((option) => option.label);
const reopen = async () => {
  vm.close();
  vm.open();
  await vi.waitFor(() => expect(vm.visible()).toBe(true));
  await new Promise((resolve) => setTimeout(resolve));
};
const fill = () => {
  vm.concept.set('Recibo');
  vm.amount.set('1000');
  vm.categoryId.set('utilities');
};
const payments = async () => {
  const result = await injector.get(MovementRepository).servicePayments();
  if (!result.isOk) throw result.error;
  return result.data;
};

beforeEach(async () => {
  injector = Injector.create({ providers: [provideCoreMocks(), RegisterMovementViewModel] });
  vm = injector.get(RegisterMovementViewModel);
  await reopen();
});

test('offers a service created in Ajustes the next time it opens', async () => {
  expect(labels()).toEqual(['Agua', 'Luz / Energía', 'Internet']);

  await injector.get(CatalogService).saveService({ name: 'Telefonía', icon: 'call' });
  await reopen();

  expect(labels()).toContain('Telefonía');
});

test('drops the service chosen when it was deleted, and keeps one that is still there', async () => {
  vm.serviceId.set('agua');
  await reopen();
  expect(vm.serviceId()).toBe('agua');

  await injector.get(CatalogService).removeService('agua');
  await reopen();

  expect(labels()).not.toContain('Agua');
  expect(vm.serviceId()).toBeUndefined();
});

test('forgets the service when it becomes an income, even back in an expense', () => {
  vm.serviceId.set('agua');

  vm.chooseKind('income');
  vm.chooseKind('expense');

  expect(vm.serviceId()).toBeUndefined();
});

test('links the service on save and starts over without one', async () => {
  fill();
  vm.serviceId.set('agua');

  expect(await vm.submit()).toBe(true);

  expect((await payments()).get('agua')).toHaveLength(1);
  expect(vm.serviceId()).toBeUndefined();
});

test.each([
  ['utilities', HINT],
  ['housing', HINT],
  ['groceries', ''],
  [undefined, ''],
])('with the category %s the invitation is "%s", and no service is chosen', (category, hint) => {
  vm.categoryId.set(category);

  expect(vm.serviceHint()).toBe(hint);
  expect(vm.serviceId()).toBeUndefined();
});

test('the invitation goes away once a service is chosen', () => {
  vm.categoryId.set('utilities');
  vm.serviceId.set('agua');

  expect(vm.serviceHint()).toBe('');
});

test('registers without a service when the services cannot be read', async () => {
  vm.serviceId.set('agua');
  vi.spyOn(injector.get(ServiceRepository), 'all').mockResolvedValue(Result.fail(new Error('no')));
  await reopen();
  expect(vm.serviceOptions()).toEqual([]);

  fill();

  expect(await vm.submit()).toBe(true);
  expect((await payments()).size).toBe(0);
});

test('asks for the permission after recording the payment of a service', async () => {
  const askOnce = vi.spyOn(injector.get(NotificationScheduler), 'askOnce').mockReturnValue(new Promise(() => undefined));
  fill();
  vm.serviceId.set('agua');

  expect(await vm.submit()).toBe(true);

  expect(askOnce).toHaveBeenCalledTimes(1);
});

test('does not ask for the permission without a service, nor when the payment is not stored', async () => {
  const askOnce = vi.spyOn(injector.get(NotificationScheduler), 'askOnce');
  fill();
  await vm.submit();

  fill();
  vm.serviceId.set('agua');
  vi.spyOn(injector.get(MovementRepository), 'add').mockResolvedValue(Result.fail(new Error('disk')));
  expect(await vm.submit()).toBe(false);

  expect(askOnce).not.toHaveBeenCalled();
});
