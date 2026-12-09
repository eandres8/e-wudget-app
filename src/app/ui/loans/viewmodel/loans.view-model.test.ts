import { Component, inject } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { render, waitFor } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MockLoanRepository } from '@src/app/core/repositories/loan/mock-loan.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { LoansViewModel } from '@src/app/ui/loans/viewmodel/loans.view-model.ts';

@Component({ selector: 'loans-probe', template: '', providers: [LoanFormViewModel, LoansViewModel] })
class Probe {
  readonly vm = inject(LoansViewModel);
}

const push = vi.fn(() => Promise.resolve(true));

const open = async (providers: unknown[] = []) => {
  const view = await render(Probe, {
    providers: [provideCoreMocks(), { provide: NativeNavigation, useValue: { push } }, ...providers] as never,
  });
  const vm = view.componentRef.instance.vm;
  await waitFor(() => expect(vm.status()).not.toBe('loading'));
  const service = view.componentRef.injector.get(LoanService);
  const generation = view.componentRef.injector.get(DatabaseGeneration);
  const repository = view.componentRef.injector.get(LoanRepository);
  return { vm, service, generation, repository };
};

const summary = (vm: LoansViewModel) => [
  vm.pendingTotal(),
  vm.installmentTotal(),
  vm.activeLabel(),
  vm.entitiesLabel(),
];

const removeDemo = async (service: LoanService) => {
  for (const id of ['bancolombia', 'davivienda', 'bogota']) await service.remove(id);
};

const draft = (bank: string, pending = '1000', installment = '100') => ({
  bank,
  label: '',
  principal: '1000',
  term: '12',
  pending,
  installment,
  dueDay: '10',
  nextInstallment: '',
});

test('adds the open loans up into the summary card, one row each', async () => {
  const { vm } = await open();

  expect(summary(vm)).toEqual(['$24.650.000', '$1.120.000', '3 activos', '3 bancos']);
  expect(vm.rows().map((row) => [row.bank, row.pending, row.installment, row.status])).toEqual([
    ['Bancolombia', '$14.200.000', '$620.000', 'current'],
    ['Davivienda', '$7.850.000', '$340.000', 'pending'],
    ['Banco de Bogotá', '$2.600.000', '$160.000', 'overdue'],
  ]);
  expect(vm.closedRows()).toEqual([]);
});

test('with no loans it shows zeros', async () => {
  const { vm, service } = await open();

  await removeDemo(service);

  await waitFor(() => expect(vm.rows()).toEqual([]));
  expect(summary(vm)).toEqual(['$0', '$0', '0 activos', '0 bancos']);
});

test('counts banks without repeating them, ignoring case', async () => {
  const { vm, service } = await open();
  await removeDemo(service);

  await service.register(draft('Davivienda'));
  await waitFor(() => expect(vm.activeLabel()).toBe('1 activo'));
  expect(vm.entitiesLabel()).toBe('1 banco');
  await service.register(draft('DAVIVIENDA'));

  await waitFor(() => expect(vm.activeLabel()).toBe('2 activos'));
  expect(vm.entitiesLabel()).toBe('1 banco');
});

test('closed loans count for nothing and paid-off ones add no installment', async () => {
  const { vm, service } = await open();

  await service.close('davivienda');
  await service.edit('bogota', { ...draft('Banco de Bogotá', '0', '160000'), nextInstallment: '8' });

  await waitFor(() => expect(vm.activeLabel()).toBe('2 activos'));
  await waitFor(() => expect(summary(vm)).toEqual(['$14.200.000', '$620.000', '2 activos', '2 bancos']));
  expect(vm.closedRows().map((row) => [row.bank, row.status])).toEqual([['Davivienda', 'closed']]);
});

test('lists the latest closed first', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { vm, service } = await open();

  vi.setSystemTime(Date.now() + 1000);
  await service.close('bancolombia');
  vi.setSystemTime(Date.now() + 1000);
  await service.close('bogota');
  vi.useRealTimers();

  await waitFor(() => expect(vm.closedRows().map((row) => row.id)).toEqual(['bogota', 'bancolombia']));
});

test('says it could not read the loans', async () => {
  class Broken extends MockLoanRepository {
    override async all() {
      return Result.fail(new Error('locked'));
    }
  }
  const { vm } = await open([{ provide: LoanRepository, useClass: Broken }]);

  expect(vm.status()).toBe('error');
});

test('reads again when the database is recreated', async () => {
  const { vm, repository, generation } = await open();
  await repository.remove('bogota');
  expect(vm.rows()).toHaveLength(3);

  generation.bump();

  await waitFor(() => expect(vm.rows()).toHaveLength(2));
});

test('opening a loan pushes its detail', async () => {
  const { vm } = await open();

  vm.open('davivienda');

  expect(push).toHaveBeenCalledWith(['/loan', 'davivienda']);
});
