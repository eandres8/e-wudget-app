import { Component, inject } from '@angular/core';
import { render } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CardPurchaseFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-purchase-form.view-model.ts';

@Component({ selector: 'purchase-form-probe', template: '', providers: [CardPurchaseFormViewModel] })
class Probe {
  readonly form = inject(CardPurchaseFormViewModel);
}

const open = async () => {
  const view = await render(Probe, { providers: [provideCoreMocks()] as never });
  return {
    form: view.componentRef.instance.form,
    service: view.componentRef.injector.get(CardPurchaseService),
    repository: view.componentRef.injector.get(CardPurchaseRepository),
  };
};

const fill = (form: CardPurchaseFormViewModel) => {
  form.description.set('Tiquetes Avianca');
  form.installments.set('6');
  form.total.set('1140000');
};

const stored = async (service: CardPurchaseService) => {
  const read = await service.ofCard('nu');
  if (!read.isOk) throw read.error;
  return read.data;
};

test('opens empty with the sheet texts of a new purchase', async () => {
  const { form } = await open();
  form.description.set('sobra');

  form.open('nu');

  expect(form.visible()).toBe(true);
  expect([form.description(), form.installments(), form.total()]).toEqual(['', '', '']);
  expect([form.title(), form.submitLabel()]).toEqual(['Nueva Compra', 'Guardar Compra']);
});

test('closing without saving stores nothing', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);

  form.close();

  expect(form.visible()).toBe(false);
  expect(service.revision()).toBe(0);
  expect(await stored(service)).toEqual([]);
});

test('saving stores the purchase on the card, closes the sheet and clears the fields', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  expect(form.description()).toBe('');
  const [purchase] = await stored(service);
  expect([purchase.description, purchase.installments, purchase.total.pesos]).toEqual(['Tiquetes Avianca', 6, 1_140_000]);
});

test('editing opens with the purchase and saves the changes', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);
  await form.submit();
  const [purchase] = await stored(service);

  form.edit(purchase);
  expect([form.title(), form.submitLabel(), form.description(), form.installments(), form.total()]).toEqual([
    'Editar Compra', 'Guardar Cambios', 'Tiquetes Avianca', '6', '1140000',
  ]);
  form.installments.set('12');
  expect(await form.submit()).toBe(true);

  const [edited] = await stored(service);
  expect([edited.id, edited.installments, edited.purchasedAt]).toEqual([purchase.id, 12, purchase.purchasedAt]);
});

test.each([
  ['an empty field', (form: CardPurchaseFormViewModel) => form.installments.set(''), 'Falta completar: cuotas'],
  ['zero installments', (form: CardPurchaseFormViewModel) => form.installments.set('0'), 'Las cuotas deben ser un número entero desde 1'],
  ['a zero total', (form: CardPurchaseFormViewModel) => form.total.set('0'), 'El valor total debe ser mayor que cero'],
])('%s keeps the sheet open with the error and what was typed', async (_, change, message) => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);
  change(form);

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe(message);
  expect(form.description()).toBe('Tiquetes Avianca');
  expect(await stored(service)).toEqual([]);
});

test('a failed save keeps the sheet open with the error and what was typed', async () => {
  const { form, repository } = await open();
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  form.open('nu');
  fill(form);

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('No se pudo guardar la compra. Intenta de nuevo.');
  expect(form.total()).toBe('1140000');
});

test('does not close while saving, and a second submit stores nothing more', async () => {
  const { form, service } = await open();
  form.open('nu');
  fill(form);

  const results = await Promise.all([form.submit(), form.submit(), Promise.resolve(form.close())]);

  expect(results.slice(0, 2)).toEqual([true, false]);
  expect(await stored(service)).toHaveLength(1);
});
