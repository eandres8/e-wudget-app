import { Component, inject } from '@angular/core';
import { render } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

@Component({ selector: 'card-form-probe', template: '', providers: [CreditCardFormViewModel] })
class Probe {
  readonly form = inject(CreditCardFormViewModel);
}

const open = async () => {
  const view = await render(Probe, { providers: [provideCoreMocks()] as never });
  return {
    form: view.componentRef.instance.form,
    service: view.componentRef.injector.get(CreditCardService),
    repository: view.componentRef.injector.get(CreditCardRepository),
  };
};

const fill = (form: CreditCardFormViewModel) => {
  form.name.set('Falabella');
  form.last4.set('0042');
  form.limit.set('2000000');
  form.cutoffDay.set('5');
  form.dueDay.set('20');
};

test('opens empty, on Visa, with the sheet texts', async () => {
  const { form } = await open();
  form.name.set('sobra');
  form.network.set('amex');

  form.open();

  expect(form.visible()).toBe(true);
  expect([form.name(), form.network(), form.last4(), form.limit(), form.used(), form.cutoffDay(), form.dueDay()]).toEqual([
    '', 'visa', '', '', '', '', '',
  ]);
  expect([form.title, form.submitLabel]).toEqual(['Agregar Tarjeta', 'Guardar Tarjeta']);
});

test('closing without saving stores nothing', async () => {
  const { form, service } = await open();
  const before = await service.cards();
  form.open();
  fill(form);

  form.close();

  expect(form.visible()).toBe(false);
  expect(service.revision()).toBe(0);
  expect(await service.cards()).toEqual(before);
});

test('saving closes the sheet, stores the card and clears the fields', async () => {
  const { form, service } = await open();
  form.open();
  fill(form);

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  expect(form.name()).toBe('');
  expect(service.revision()).toBe(1);
  const cards = await service.cards();
  expect(cards.isOk && cards.data.at(-1)?.last4).toBe('0042');
});

test('a missing datum keeps the sheet open, with the error and what was typed', async () => {
  const { form } = await open();
  form.open();
  fill(form);
  form.cutoffDay.set('');

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('Falta completar: día de corte');
  expect(form.name()).toBe('Falabella');
});

test('a failed save keeps the sheet open with the error and what was typed', async () => {
  const { form, repository } = await open();
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  form.open();
  fill(form);

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('No se pudo guardar la tarjeta. Intenta de nuevo.');
  expect(form.limit()).toBe('2000000');
});

test('does not close while saving, and a second submit stores nothing more', async () => {
  const { form, service } = await open();
  form.open();
  fill(form);

  const results = await Promise.all([form.submit(), form.submit(), Promise.resolve(form.close())]);

  expect(results.slice(0, 2)).toEqual([true, false]);
  expect(service.revision()).toBe(1);
});
