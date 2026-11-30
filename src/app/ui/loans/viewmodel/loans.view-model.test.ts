import { Injector } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';
import { MOCK_LOANS } from '@src/app/ui/loans/viewmodel/loans.mock.ts';
import { LoansViewModel } from '@src/app/ui/loans/viewmodel/loans.view-model.ts';

let vm: LoansViewModel;
let push: ReturnType<typeof vi.fn>;

beforeEach(() => {
  push = vi.fn(() => Promise.resolve(true));
  vm = Injector.create({
    providers: [LoanFormViewModel, LoansViewModel, { provide: NativeNavigation, useValue: { push } }],
  }).get(LoansViewModel);
});

test('adds the sample loans up into the summary card', () => {
  expect(vm.pendingTotal()).toBe('$24.650.000');
  expect(vm.installmentTotal()).toBe('$1.120.000');
  expect(vm.activeLabel()).toBe('3 activos');
  expect(vm.entitiesLabel()).toBe('3 bancos');
});

test('words a single loan in the singular', () => {
  vm.loans.set([MOCK_LOANS[0]]);

  expect(vm.pendingTotal()).toBe('$14.200.000');
  expect(vm.installmentTotal()).toBe('$620.000');
  expect(vm.activeLabel()).toBe('1 activo');
  expect(vm.entitiesLabel()).toBe('1 banco');
});

test('draws one row per loan with its figures formatted', () => {
  expect(vm.rows().map((row) => [row.bank, row.pending, row.installment])).toEqual([
    ['Bancolombia', '$14.200.000', '$620.000'],
    ['Davivienda', '$7.850.000', '$340.000'],
    ['Banco de Bogotá', '$2.600.000', '$160.000'],
  ]);
});

test('has a loan in each state', () => {
  expect(vm.rows().map((row) => row.status)).toEqual(['current', 'pending', 'overdue']);
});

test('a valid submit leaves the list and the totals as they were', () => {
  vm.form.open();
  vm.form.bank.set('BBVA');
  vm.form.pending.set('5000000');
  vm.form.installment.set('250000');

  expect(vm.form.submit()).toBe(true);

  expect(vm.rows()).toHaveLength(3);
  expect(vm.pendingTotal()).toBe('$24.650.000');
});

test('opening a loan pushes its detail', () => {
  vm.open('davivienda');

  expect(push).toHaveBeenCalledWith(['/loan', 'davivienda']);
});
