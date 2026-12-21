import { Component, inject } from '@angular/core';
import { render } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CardSubscriptionFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-subscription-form.view-model.ts';

@Component({ selector: 'subscription-form-probe', template: '', providers: [CardSubscriptionFormViewModel] })
class Probe {
  readonly form = inject(CardSubscriptionFormViewModel);
}

const open = async () => {
  const view = await render(Probe, { providers: [provideCoreMocks()] as never });
  return {
    form: view.componentRef.instance.form,
    service: view.componentRef.injector.get(CardSubscriptionService),
    repository: view.componentRef.injector.get(CardSubscriptionRepository),
  };
};

const fill = (form: CardSubscriptionFormViewModel) => {
  form.name.set('Spotify Duo');
  form.amount.set('21900');
  form.chargeDay.set('18');
};

const stored = async (service: CardSubscriptionService) => {
  const read = await service.ofCard('nu');
  if (!read.isOk) throw read.error;
  return read.data;
};

test('opens empty and monthly with the sheet texts of a new subscription', async () => {
  const { form } = await open();
  form.frequency.set('yearly');
  form.name.set('sobra');

  form.open('nu');

  expect(form.visible()).toBe(true);
  expect([form.name(), form.frequency(), form.amount(), form.chargeDay(), form.chargeMonth()]).toEqual([
    '', 'monthly', '', '', '',
  ]);
  expect([form.title(), form.submitLabel()]).toEqual(['Nueva Suscripción', 'Guardar Suscripción']);
});

test('saving a monthly one stores it active and closes the sheet', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  const [saved] = await stored(service);
  expect([saved.name, saved.status, saved.chargeDay, saved.chargeMonth]).toEqual(['Spotify Duo', 'active', 18, undefined]);
});

test('saving a yearly one keeps its month', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);
  form.frequency.set('yearly');
  form.chargeDay.set('25');
  form.chargeMonth.set('3');

  expect(await form.submit()).toBe(true);

  const [saved] = await stored(service);
  expect([saved.frequency, saved.chargeDay, saved.chargeMonth]).toEqual(['yearly', 25, 3]);
});

test('a yearly one without month stays open with the error', async () => {
  const { form } = await open();
  form.open('nu');
  fill(form);
  form.frequency.set('yearly');

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('Falta completar: mes de cobro');
});

test('a day out of range stays open with what was typed', async () => {
  const { form } = await open();
  form.open('nu');
  fill(form);
  form.chargeDay.set('32');

  expect(await form.submit()).toBe(false);

  expect(form.error()).toBe('El día de cobro debe estar entre 1 y 31');
  expect(form.name()).toBe('Spotify Duo');
});

test('editing opens with the subscription, keeps its state and saves the changes', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);
  await form.submit();
  const [saved] = await stored(service);
  await service.suspend(saved);
  const [suspended] = await stored(service);

  form.edit(suspended);
  expect([form.title(), form.submitLabel(), form.name(), form.amount(), form.chargeDay()]).toEqual([
    'Editar Suscripción', 'Guardar Cambios', 'Spotify Duo', '21900', '18',
  ]);
  form.amount.set('49900');
  expect(await form.submit()).toBe(true);

  const [edited] = await stored(service);
  expect([edited.amount.pesos, edited.status]).toEqual([49_900, 'suspended']);
});

test('a failed save keeps the sheet open with the error and what was typed', async () => {
  const { form, repository } = await open();
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  form.open('nu');
  fill(form);

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('No se pudo guardar la suscripción. Intenta de nuevo.');
  expect(form.amount()).toBe('21900');
});

test('does not close while saving, and a second submit stores nothing more', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);

  const results = await Promise.all([form.submit(), form.submit(), Promise.resolve(form.close())]);

  expect(results.slice(0, 2)).toEqual([true, false]);
  expect(await stored(service)).toHaveLength(1);
});
