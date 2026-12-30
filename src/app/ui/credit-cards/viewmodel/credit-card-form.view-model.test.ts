import { Component, inject } from '@angular/core';
import { render } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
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
    askOnce: vi.spyOn(view.componentRef.injector.get(NotificationScheduler), 'askOnce'),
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
  expect([form.name(), form.network(), form.last4(), form.limit(), form.manualBalance(), form.cutoffDay(), form.dueDay()]).toEqual([
    '', 'visa', '', '', '', '', '',
  ]);
  expect([form.title(), form.submitLabel(), form.editing()]).toEqual(['Agregar Tarjeta', 'Guardar Tarjeta', false]);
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

const firstCard = async (service: CreditCardService) => {
  const cards = await service.cards();
  if (!cards.isOk) throw cards.error;
  return cards.data[0];
};

test('edits a card: opens with its values and the sheet texts of an edit', async () => {
  const { form, service } = await open();
  const card = await firstCard(service);

  form.edit(card, Money.of(3_280_000));

  expect(form.visible()).toBe(true);
  expect([form.title(), form.eyebrow(), form.submitLabel(), form.editing(), form.usedTotal()]).toEqual([
    'Editar Tarjeta',
    'Actualizar información',
    'Guardar Cambios',
    true,
    '$3.280.000',
  ]);
  expect([form.name(), form.network(), form.last4(), form.limit(), form.manualBalance(), form.cutoffDay(), form.dueDay()]).toEqual([
    'Bancolombia Black', 'visa', '4821', '8000000', '2450000', '15', '2',
  ]);
});

test('saving an edit updates the card, keeps its id and closes the sheet', async () => {
  const { form, service } = await open();
  const card = await firstCard(service);
  form.edit(card, card.manualBalance);
  form.limit.set('10000000');

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  const saved = await service.byId(card.id);
  expect(saved.isOk && [saved.data?.limit.pesos, saved.data?.name]).toEqual([10_000_000, 'Bancolombia Black']);
  expect(service.revision()).toBe(1);
});

test('an invalid edit keeps the sheet open with what was typed', async () => {
  const { form, service } = await open();
  const card = await firstCard(service);
  form.edit(card, card.manualBalance);
  form.name.set('   ');

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('Falta completar: nombre');
  expect(form.name()).toBe('   ');
});

test('a failed edit keeps the sheet open with the error', async () => {
  const { form, service, repository } = await open();
  vi.spyOn(repository, 'update').mockResolvedValue(Result.fail(new Error('disk')));
  const card = await firstCard(service);
  form.edit(card, card.manualBalance);

  expect(await form.submit()).toBe(false);

  expect(form.visible()).toBe(true);
  expect(form.error()).toBe('No se pudo guardar la tarjeta. Intenta de nuevo.');
});

test('opening a new card after an edit goes back to the registration texts', async () => {
  const { form, service } = await open();
  const card = await firstCard(service);
  form.edit(card, card.manualBalance);

  form.open();

  expect([form.title(), form.editing(), form.name(), form.usedTotal()]).toEqual(['Agregar Tarjeta', false, '', '']);
});

test('asks for the permission after registering a card, without holding the sheet', async () => {
  const { form, askOnce } = await open();
  askOnce.mockReturnValue(new Promise(() => undefined));
  form.open();
  fill(form);

  expect(await form.submit()).toBe(true);

  expect(form.visible()).toBe(false);
  expect(askOnce).toHaveBeenCalledTimes(1);
});

test('does not ask for the permission when the card is not stored, nor on an edit', async () => {
  const { form, service, repository, askOnce } = await open();
  const card = await firstCard(service);
  form.edit(card, card.manualBalance);
  await form.submit();
  vi.spyOn(repository, 'add').mockResolvedValue(Result.fail(new Error('disk')));
  form.open();
  fill(form);
  await form.submit();

  expect(askOnce).not.toHaveBeenCalled();
});
