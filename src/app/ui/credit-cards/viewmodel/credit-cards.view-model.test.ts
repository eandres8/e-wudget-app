import { Component, inject } from '@angular/core';
import { render, waitFor } from '@ng-native/testing';
import { NativeNavigation } from '@ng-native/router';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { CreditCardFormViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-card-form.view-model.ts';
import { CreditCardsViewModel } from '@src/app/ui/credit-cards/viewmodel/credit-cards.view-model.ts';

@Component({
  selector: 'cards-probe',
  template: '',
  providers: [CreditCardFormViewModel, CreditCardsViewModel],
})
class Probe {
  readonly vm = inject(CreditCardsViewModel);
}

const open = async (providers: unknown[] = []) => {
  const view = await render(Probe, {
    providers: [provideCoreMocks(), { provide: NativeNavigation, useValue: { push: vi.fn() } }, ...providers] as never,
  });
  const vm = view.componentRef.instance.vm;
  await waitFor(() => expect(vm.status()).not.toBe('loading'));
  return {
    vm,
    service: view.componentRef.injector.get(CreditCardService),
    purchases: view.componentRef.injector.get(CardPurchaseService),
    generation: view.componentRef.injector.get(DatabaseGeneration),
  };
};

const summary = (vm: CreditCardsViewModel) => [
  vm.usedTotal(),
  vm.availableTotal(),
  vm.limitTotal(),
  vm.usagePercent(),
  vm.countLabel(),
];

test('adds up the demo cards: $4.290.000 used of $18.000.000, 24 %', async () => {
  const { vm } = await open();

  expect(summary(vm)).toEqual(['$4.290.000', '$13.710.000', '$18.000.000', 24, '3 tarjetas']);
});

test('draws one row per card in the order registered, with the figures formatted', async () => {
  const { vm } = await open();

  expect(vm.rows().map((row) => row.name)).toEqual(['Bancolombia Black', 'Nu Mastercard', 'Amex Gold']);
  expect(vm.rows()[0]).toMatchObject({
    network: 'visa',
    last4: '4821',
    cutoffDay: 15,
    dueDay: 2,
    used: '$2.450.000',
    available: '$5.550.000',
  });
  expect(vm.rows()[1].last4).toBe('0042');
});

test('a new card goes to the end and the totals follow, without leaving the view', async () => {
  const { vm, service } = await open();

  await service.register({
    name: 'Falabella',
    network: 'visa',
    last4: '1111',
    limit: '2000000',
    manualBalance: '',
    cutoffDay: '5',
    dueDay: '20',
  });

  await waitFor(() => expect(vm.rows()).toHaveLength(4));
  expect(vm.rows()[3].name).toBe('Falabella');
  expect(vm.rows()[3].available).toBe('$2.000.000');
  expect(summary(vm)).toEqual(['$4.290.000', '$15.710.000', '$20.000.000', 21, '4 tarjetas']);
});

test('has a single card in the singular', async () => {
  class One extends MockCreditCardRepository {
    override async all() {
      const all = await super.all();
      return all.isOk ? Result.ok(all.data.slice(0, 1)) : all;
    }
  }

  const { vm } = await open([{ provide: CreditCardRepository, useClass: One }]);

  expect(vm.countLabel()).toBe('1 tarjeta');
});

test('without cards everything is $0 and the bar is empty', async () => {
  class None extends MockCreditCardRepository {
    override async all() {
      return Result.ok([]);
    }
  }

  const { vm } = await open([{ provide: CreditCardRepository, useClass: None }]);

  expect(vm.status()).toBe('ready');
  expect(vm.rows()).toEqual([]);
  expect(summary(vm)).toEqual(['$0', '$0', '$0', 0, '0 tarjetas']);
});

test('says it could not read the cards', async () => {
  class Broken extends MockCreditCardRepository {
    override async all() {
      return Result.fail(new Error('locked'));
    }
  }

  const { vm } = await open([{ provide: CreditCardRepository, useClass: Broken }]);

  expect(vm.status()).toBe('error');
});

test('reads again when the database is replaced', async () => {
  const { vm, generation } = await open();
  let reads = 0;
  const repository = (vm as unknown as { service: CreditCardService }).service;
  const all = repository.accounts.bind(repository);
  repository.accounts = () => {
    reads++;
    return all();
  };

  generation.bump();

  await waitFor(() => expect(reads).toBe(1));
});

test('adds what the purchases still owe to each card, in the rows and the totals', async () => {
  const { vm, purchases } = await open();
  await purchases.add('bancolombia', { description: 'TV', installments: '12', total: '1.200.000' });

  await waitFor(() => expect(vm.rows()[0].used).toBe('$3.650.000'));
  expect(vm.rows()[0].available).toBe('$4.350.000');
  expect(summary(vm)).toEqual(['$5.490.000', '$12.510.000', '$18.000.000', 31, '3 tarjetas']);
});

test('pushes the detail of the card pressed', async () => {
  const push = vi.fn(() => Promise.resolve(true));
  const { vm } = await open([{ provide: NativeNavigation, useValue: { push } }]);

  vm.open('nu');

  expect(push).toHaveBeenCalledExactlyOnceWith(['/tarjeta', 'nu']);
});
