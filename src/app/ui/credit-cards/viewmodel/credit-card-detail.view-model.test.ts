import { PlatformLocation } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { render, waitFor } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CardPurchaseFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-purchase-form.view-model.ts';
import { CardSubscriptionFormViewModel } from '@src/app/ui/credit-cards/viewmodel/card-subscription-form.view-model.ts';
import { CreditCardDetailViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-detail.view-model.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';

@Component({
  selector: 'card-detail-probe',
  template: '',
  providers: [CreditCardFormViewModel, CardPurchaseFormViewModel, CardSubscriptionFormViewModel, CreditCardDetailViewModel],
})
class Probe {
  readonly vm = inject(CreditCardDetailViewModel);
}

let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;
let previous: string | null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 20, 10, 0));
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
  previous = '/tarjetas';
});
afterEach(() => vi.useRealTimers());

const open = async (id = 'bancolombia') => {
  const view = await render(Probe, {
    providers: [
      provideCoreMocks(),
      { provide: NativeNavigation, useValue: { back, reset } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => previous } },
    ] as never,
  });
  const vm = view.componentRef.instance.vm;
  vm.id.set(id);
  await waitFor(() => expect(vm.status()).not.toBe('loading'));
  await waitFor(() => expect(vm.purchasesStatus()).not.toBe('loading'));
  await waitFor(() => expect(vm.subscriptionsStatus()).not.toBe('loading'));
  const injector = view.componentRef.injector;
  return {
    vm,
    cards: injector.get(CreditCardRepository),
    purchaseRepository: injector.get(CardPurchaseRepository),
    subscriptionRepository: injector.get(CardSubscriptionRepository),
    purchases: injector.get(CardPurchaseService),
    subscriptions: injector.get(CardSubscriptionService),
    generation: injector.get(DatabaseGeneration),
  };
};

const failure = Result.fail(new Error('disk'));

const addPurchase = async (
  purchases: CardPurchaseService,
  changes: { description?: string; installments?: string; total?: string } = {},
) => {
  const saved = await purchases.add('bancolombia', {
    description: 'MacBook Air M3',
    installments: '12',
    total: '4560000',
    ...changes,
  });
  if (!saved.isOk) throw saved.error;
  return saved.data;
};

const addSubscription = async (
  subscriptions: CardSubscriptionService,
  changes: Partial<Parameters<CardSubscriptionService['add']>[1]> = {},
) => {
  const saved = await subscriptions.add('bancolombia', {
    name: 'Netflix Plan Estándar',
    frequency: 'monthly',
    amount: '44900',
    chargeDay: '10',
    chargeMonth: '',
    ...changes,
  });
  if (!saved.isOk) throw saved.error;
  return saved.data;
};

test('derives the card and its figures from the id', async () => {
  const { vm } = await open();

  expect(vm.status()).toBe('ready');
  expect(vm.card()?.name).toBe('Bancolombia Black');
  expect([vm.used(), vm.available()]).toEqual(['$2.450.000', '$5.550.000']);
  expect([vm.purchaseRows(), vm.subscriptionRows()]).toEqual([[], []]);
});

test('has no card for an unknown id, and opens nothing', async () => {
  const { vm } = await open('no-existe');

  expect(vm.status()).toBe('missing');
  vm.openEdit();
  vm.openRemove();
  vm.openAddPurchase();
  vm.openAddSubscription();
  expect([vm.form.visible(), vm.removing(), vm.purchaseForm.visible(), vm.subscriptionForm.visible()]).toEqual([
    false, false, false, false,
  ]);
});

test('says it could not read the card', async () => {
  const { vm, cards } = await open();
  vi.spyOn(cards, 'byId').mockResolvedValue(failure);

  vm.id.set('nu');

  await waitFor(() => expect(vm.status()).toBe('error'));
});

test('another id replaces the card', async () => {
  const { vm } = await open();

  vm.id.set('nu');

  await waitFor(() => expect(vm.card()?.name).toBe('Nu Mastercard'));
});

test('reads again when the database is replaced', async () => {
  const { vm, generation, cards } = await open();
  const byId = vi.spyOn(cards, 'byId');

  generation.bump();

  await waitFor(() => expect(byId).toHaveBeenCalled());
  expect(vm.status()).toBe('ready');
});

test('goes back, or replaces the stack with the cards when there is no history', async () => {
  const { vm } = await open();
  vm.back();
  expect(back).toHaveBeenCalledTimes(1);

  previous = null;
  vm.back();
  expect(reset).toHaveBeenCalledExactlyOnceWith('/tarjetas');
});

// ---------------------------------------------------------------- the card

test('editing opens the form with the card and the balance with its purchases', async () => {
  const { vm, purchases } = await open();
  await addPurchase(purchases, { total: '1200000' });
  await waitFor(() => expect(vm.used()).toBe('$3.650.000'));

  vm.openEdit();

  expect(vm.form.visible()).toBe(true);
  expect([vm.form.title(), vm.form.name(), vm.form.manualBalance(), vm.form.usedTotal()]).toEqual([
    'Editar Tarjeta', 'Bancolombia Black', '2450000', '$3.650.000',
  ]);
});

test('saving an edit recalculates the available limit', async () => {
  const { vm } = await open();
  vm.openEdit();
  vm.form.limit.set('10000000');

  expect(await vm.form.submit()).toBe(true);

  await waitFor(() => expect(vm.available()).toBe('$7.550.000'));
});

test('an invalid edit keeps the sheet open and the card unchanged', async () => {
  const { vm } = await open();
  vm.openEdit();
  vm.form.limit.set('0');

  expect(await vm.form.submit()).toBe(false);

  expect(vm.form.visible()).toBe(true);
  expect(vm.form.error()).not.toBe('');
  expect(vm.available()).toBe('$5.550.000');
});

test('a card over its limit has nothing available', async () => {
  const { vm } = await open();
  vm.openEdit();
  vm.form.limit.set('1000000');
  await vm.form.submit();

  await waitFor(() => expect(vm.available()).toBe('$0'));
});

// ---------------------------------------------------------------- the purchases

test('a purchase raises the balance and lowers the available limit', async () => {
  const { vm, purchases } = await open();

  vm.openAddPurchase();
  expect([vm.purchaseForm.visible(), vm.purchaseForm.title()]).toEqual([true, 'Nueva Compra']);
  vm.purchaseForm.description.set('Tiquetes Avianca');
  vm.purchaseForm.installments.set('6');
  vm.purchaseForm.total.set('1140000');
  expect(await vm.purchaseForm.submit()).toBe(true);

  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(1));
  expect(vm.purchaseRows()[0]).toMatchObject({
    description: 'Tiquetes Avianca',
    date: '20 Nov 2026',
    progress: 'Cuota 1 de 6',
    total: '$1.140.000',
    installment: '$190.000 / mes',
    paid: false,
  });
  expect([vm.used(), vm.available()]).toEqual(['$3.590.000', '$4.410.000']);
  expect(purchases.revision()).toBe(1);
});

test('the installment in progress and the pending follow the cutoff day', async () => {
  const { vm, purchases, generation } = await open();
  vi.setSystemTime(new Date(2026, 5, 12, 10, 0));
  await addPurchase(purchases);
  vi.setSystemTime(new Date(2026, 10, 20, 10, 0));
  generation.bump();

  await waitFor(() => expect(vm.purchaseRows()[0]?.progress).toBe('Cuota 7 de 12'));
  expect(vm.purchaseRows()[0]).toMatchObject({ date: '12 Jun 2026', total: '$4.560.000', installment: '$380.000 / mes' });
  expect(vm.used()).toBe('$4.730.000');
});

test('a purchase in one installment says so', async () => {
  const { vm, purchases } = await open();
  await addPurchase(purchases, { installments: '1', total: '500000' });

  await waitFor(() => expect(vm.purchaseRows()[0]?.progress).toBe('1 cuota (sin interés)'));
});

test('a purchase with every installment billed is paid and adds nothing', async () => {
  const { vm, purchases, generation } = await open();
  vi.setSystemTime(new Date(2026, 0, 1, 10, 0));
  await addPurchase(purchases, { installments: '3', total: '300000' });
  vi.setSystemTime(new Date(2026, 10, 20, 10, 0));
  generation.bump();

  await waitFor(() => expect(vm.purchaseRows()[0]?.paid).toBe(true));
  expect(vm.purchaseRows()).toHaveLength(1);
  expect(vm.used()).toBe('$2.450.000');
});

test('two identical purchases are two rows and both add to the balance', async () => {
  const { vm, purchases } = await open();
  await addPurchase(purchases, { installments: '1', total: '100000' });
  await addPurchase(purchases, { installments: '1', total: '100000' });

  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(2));
  expect(vm.used()).toBe('$2.650.000');
});

test('editing a purchase recalculates it and keeps its date', async () => {
  const { vm, purchases, generation } = await open();
  vi.setSystemTime(new Date(2026, 5, 12, 10, 0));
  const purchase = await addPurchase(purchases);
  vi.setSystemTime(new Date(2026, 10, 20, 10, 0));
  generation.bump();
  await waitFor(() => expect(vm.purchaseRows()[0]?.progress).toBe('Cuota 7 de 12'));

  vm.openEditPurchase(purchase.id);
  expect(vm.purchaseForm.title()).toBe('Editar Compra');
  vm.purchaseForm.installments.set('24');
  expect(await vm.purchaseForm.submit()).toBe(true);

  await waitFor(() => expect(vm.purchaseRows()[0]?.installment).toBe('$190.000 / mes'));
  expect(vm.purchaseRows()[0].date).toBe('12 Jun 2026');
  expect(vm.used()).toBe('$5.870.000');
});

test('deleting a purchase asks first, then lowers the balance', async () => {
  const { vm, purchases } = await open();
  const purchase = await addPurchase(purchases, { installments: '12', total: '1200000' });
  await waitFor(() => expect(vm.used()).toBe('$3.650.000'));

  vm.openRemovePurchase(purchase.id);
  expect(vm.removingPurchase()).toBe(true);
  expect(vm.removePurchaseDetails().map((detail) => detail.value)).toEqual(['MacBook Air M3', '$1.200.000', '$1.200.000']);
  await vm.confirmRemovePurchase();

  await waitFor(() => expect(vm.purchaseRows()).toEqual([]));
  expect([vm.removingPurchase(), vm.used()]).toEqual([false, '$2.450.000']);
});

test('cancelling the deletion keeps the purchase', async () => {
  const { vm, purchases } = await open();
  const purchase = await addPurchase(purchases);
  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(1));

  vm.openRemovePurchase(purchase.id);
  vm.closeRemovePurchase();

  expect(vm.removingPurchase()).toBe(false);
  expect(vm.purchaseRows()).toHaveLength(1);
});

test('a failed deletion shows the error and keeps the purchase', async () => {
  const { vm, purchases, purchaseRepository } = await open();
  const purchase = await addPurchase(purchases);
  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(1));
  vi.spyOn(purchaseRepository, 'remove').mockResolvedValue(failure);

  vm.openRemovePurchase(purchase.id);
  await vm.confirmRemovePurchase();

  expect(vm.removePurchaseError()).toBe('No se pudo eliminar la compra. Intenta de nuevo.');
  expect(vm.removingPurchase()).toBe(true);
  expect(vm.purchaseRows()).toHaveLength(1);
});

test('a failed purchase read marks only that section', async () => {
  const { vm, purchases, purchaseRepository, subscriptions } = await open();
  await addSubscription(subscriptions);
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));
  vi.spyOn(purchaseRepository, 'ofCard').mockResolvedValue(failure);

  await addPurchase(purchases);

  await waitFor(() => expect(vm.purchasesStatus()).toBe('error'));
  expect([vm.status(), vm.subscriptionsStatus(), vm.card()?.name, vm.subscriptionRows()]).toEqual([
    'ready',
    'ready',
    'Bancolombia Black',
    expect.any(Array),
  ]);
  expect(vm.subscriptionRows()).toHaveLength(1);
  expect(vm.used()).toBe('$2.450.000');
});

test('a failed subscription read marks only that section', async () => {
  const { vm, subscriptionRepository, purchases, subscriptions } = await open();
  vi.spyOn(subscriptionRepository, 'ofCard').mockResolvedValue(failure);

  await addSubscription(subscriptions);
  await addPurchase(purchases, { installments: '1', total: '100000' });

  await waitFor(() => expect(vm.subscriptionsStatus()).toBe('error'));
  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(1));
  expect([vm.status(), vm.purchasesStatus()]).toEqual(['ready', 'ready']);
});

// ---------------------------------------------------------------- the subscriptions

test('rows describe how and when each subscription is charged', async () => {
  const { vm, subscriptions } = await open();
  await addSubscription(subscriptions);
  await addSubscription(subscriptions, { name: 'iCloud+ 200GB', frequency: 'yearly', amount: '154800', chargeDay: '25', chargeMonth: '3' });

  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(2));
  expect(vm.subscriptionRows().map((row) => [row.name, row.charge, row.amount, row.status])).toEqual([
    ['Netflix Plan Estándar', 'Cobro día 10 · Mensual', '$44.900', 'active'],
    ['iCloud+ 200GB', 'Cobro 25 Mar · Anual', '$154.800', 'active'],
  ]);
  expect(vm.activeSubscriptions()).toBe(2);
});

test('adding a subscription from the form leaves it active', async () => {
  const { vm } = await open();

  vm.openAddSubscription();
  vm.subscriptionForm.name.set('Spotify Duo');
  vm.subscriptionForm.amount.set('21900');
  vm.subscriptionForm.chargeDay.set('18');
  expect(await vm.subscriptionForm.submit()).toBe(true);

  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));
  expect(vm.subscriptionRows()[0]).toMatchObject({ charge: 'Cobro día 18 · Mensual', status: 'active' });
});

test('the panel of a subscription has its data', async () => {
  const { vm, subscriptions } = await open();
  const monthly = await addSubscription(subscriptions);
  const yearly = await addSubscription(subscriptions, { name: 'iCloud', frequency: 'yearly', chargeDay: '25', chargeMonth: '3' });
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(2));

  vm.openSubscription(monthly.id);
  expect([vm.subscription()?.name, vm.subscriptionAmount(), vm.subscriptionFrequency(), vm.subscriptionCharge()]).toEqual([
    'Netflix Plan Estándar', '$44.900', 'Mensual', 'Día 10 de cada mes',
  ]);

  vm.openSubscription(yearly.id);
  expect([vm.subscriptionFrequency(), vm.subscriptionCharge()]).toEqual(['Anual', '25 de Marzo']);
});

test('suspending and resuming move the counter and the row', async () => {
  const { vm, subscriptions } = await open();
  const subscription = await addSubscription(subscriptions);
  await addSubscription(subscriptions, { name: 'Spotify' });
  await waitFor(() => expect(vm.activeSubscriptions()).toBe(2));

  vm.openSubscription(subscription.id);
  await vm.suspendSubscription();

  await waitFor(() => expect(vm.activeSubscriptions()).toBe(1));
  expect(vm.subscriptionRows()).toHaveLength(2);
  expect(vm.subscriptionRows()[0].status).toBe('suspended');
  expect(vm.subscription()).toBeUndefined();

  vm.openSubscription(subscription.id);
  await vm.resumeSubscription();

  await waitFor(() => expect(vm.activeSubscriptions()).toBe(2));
  expect(vm.subscriptionRows()[0].status).toBe('active');
});

test('cancelling asks first and keeps the subscription in the list, then it can be reactivated', async () => {
  const { vm, subscriptions } = await open();
  const subscription = await addSubscription(subscriptions);
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));

  vm.openSubscription(subscription.id);
  vm.openCancelSubscription();
  expect(vm.cancellingSubscription()).toBe(true);
  await vm.confirmCancelSubscription();

  await waitFor(() => expect(vm.subscriptionRows()[0].status).toBe('cancelled'));
  expect([vm.cancellingSubscription(), vm.subscriptionRows()]).toEqual([false, expect.any(Array)]);
  expect(vm.activeSubscriptions()).toBe(0);

  vm.openSubscription(subscription.id);
  await vm.reactivateSubscription();

  await waitFor(() => expect(vm.subscriptionRows()[0].status).toBe('active'));
  expect(vm.subscriptionRows()[0]).toMatchObject({ name: 'Netflix Plan Estándar', amount: '$44.900' });
});

test('refusing to cancel keeps the state', async () => {
  const { vm, subscriptions } = await open();
  const subscription = await addSubscription(subscriptions);
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));

  vm.openSubscription(subscription.id);
  vm.openCancelSubscription();
  vm.closeCancelSubscription();

  expect(vm.cancellingSubscription()).toBe(false);
  expect(vm.subscriptionRows()[0].status).toBe('active');
});

test('a failed change of state keeps the panel open with the error and the state', async () => {
  const { vm, subscriptions, subscriptionRepository } = await open();
  const subscription = await addSubscription(subscriptions);
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));
  vi.spyOn(subscriptionRepository, 'update').mockResolvedValue(failure);

  vm.openSubscription(subscription.id);
  await vm.suspendSubscription();

  expect(vm.subscriptionError()).toBe('No se pudo cambiar el estado de la suscripción. Intenta de nuevo.');
  expect(vm.subscription()?.status).toBe('active');
});

test('a failed cancellation keeps the dialog open with the error', async () => {
  const { vm, subscriptions, subscriptionRepository } = await open();
  const subscription = await addSubscription(subscriptions);
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(1));
  vi.spyOn(subscriptionRepository, 'update').mockResolvedValue(failure);

  vm.openSubscription(subscription.id);
  vm.openCancelSubscription();
  await vm.confirmCancelSubscription();

  expect(vm.cancelSubscriptionError()).not.toBe('');
  expect(vm.cancellingSubscription()).toBe(true);
  expect(vm.subscriptionRows()[0].status).toBe('active');
});

test('modifying closes the panel and opens the form with the subscription, keeping its state', async () => {
  const { vm, subscriptions } = await open();
  const subscription = await addSubscription(subscriptions);
  await subscriptions.suspend(subscription);
  await waitFor(() => expect(vm.subscriptionRows()[0]?.status).toBe('suspended'));

  vm.openSubscription(subscription.id);
  vm.modifySubscription();
  expect([vm.subscription(), vm.subscriptionForm.visible(), vm.subscriptionForm.title()]).toEqual([
    undefined, true, 'Editar Suscripción',
  ]);
  vm.subscriptionForm.amount.set('49900');
  await vm.subscriptionForm.submit();

  await waitFor(() => expect(vm.subscriptionRows()[0].amount).toBe('$49.900'));
  expect(vm.subscriptionRows()[0].status).toBe('suspended');
});

// ---------------------------------------------------------------- deleting the card

test('deleting names the card and how many purchases and subscriptions go with it', async () => {
  const { vm, purchases, subscriptions } = await open();
  await addPurchase(purchases);
  await addPurchase(purchases);
  await addPurchase(purchases);
  await addSubscription(subscriptions);
  await addSubscription(subscriptions);
  await waitFor(() => expect(vm.purchaseRows()).toHaveLength(3));
  await waitFor(() => expect(vm.subscriptionRows()).toHaveLength(2));

  vm.openRemove();

  expect(vm.removing()).toBe(true);
  expect(vm.removeMessage()).toContain('Bancolombia Black');
  expect(vm.removeMessage()).toContain('3 compras');
  expect(vm.removeMessage()).toContain('2 suscripciones');
  expect(vm.removeDetails()).toEqual([
    { label: 'Tarjeta', value: 'Bancolombia Black' },
    { label: 'Compras que se borrarán', value: '3 compras' },
    { label: 'Suscripciones que se borrarán', value: '2 suscripciones' },
  ]);
});

test('confirming deletes the card and goes back, without saying it was not found', async () => {
  const { vm, cards } = await open();
  vm.openRemove();

  await vm.confirmRemove();

  const gone = await cards.byId('bancolombia');
  expect(gone.isOk && gone.data).toBeUndefined();
  expect(back).toHaveBeenCalledTimes(1);
  expect(vm.removing()).toBe(false);
  expect(vm.status()).toBe('ready');
});

test('cancelling the deletion keeps the card', async () => {
  const { vm, cards } = await open();
  vm.openRemove();
  vm.closeRemove();

  expect(vm.removing()).toBe(false);
  expect(back).not.toHaveBeenCalled();
  const kept = await cards.byId('bancolombia');
  expect(kept.isOk && kept.data?.id).toBe('bancolombia');
});

test('a failed deletion shows the error and keeps the card on screen', async () => {
  const { vm, cards } = await open();
  vi.spyOn(cards, 'remove').mockResolvedValue(failure);
  vm.openRemove();

  await vm.confirmRemove();

  expect(vm.removeError()).toBe('No se pudo eliminar la tarjeta. Intenta de nuevo.');
  expect(vm.removing()).toBe(true);
  expect(back).not.toHaveBeenCalled();
  expect(vm.card()?.name).toBe('Bancolombia Black');
});

test('an unreadable section is said in the deletion message', async () => {
  const { vm, purchaseRepository, purchases } = await open();
  vi.spyOn(purchaseRepository, 'ofCard').mockResolvedValue(failure);
  await addPurchase(purchases);
  await waitFor(() => expect(vm.purchasesStatus()).toBe('error'));

  vm.openRemove();

  expect(vm.removeMessage()).toContain('No se pudieron leer todos sus registros');
});
