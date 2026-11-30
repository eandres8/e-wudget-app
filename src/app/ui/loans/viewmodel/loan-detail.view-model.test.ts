import { PlatformLocation } from '@angular/common';
import { Injector } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { beforeEach, expect, test, vi } from 'vitest';
import { LoanDetailViewModel } from '@src/app/ui/loans/viewmodel/loan-detail.view-model.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

let vm: LoanDetailViewModel;
let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;
let previous: string | null;

beforeEach(() => {
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
  previous = '/prestamos';
  vm = Injector.create({
    providers: [
      LoanFormViewModel,
      LoanDetailViewModel,
      { provide: NativeNavigation, useValue: { back, reset } },
      { provide: PlatformLocation, useValue: { ɵurlAt: () => previous } },
    ],
  }).get(LoanDetailViewModel);
  vm.id.set('bancolombia');
});

test('derives the loan and its figures from the id', () => {
  expect(vm.loan()?.bank).toBe('Bancolombia');
  expect(vm.pending()).toBe('$14.200.000');
  expect(vm.installment()).toBe('$620.000');
  expect(vm.nextInstallment()).toEqual({ title: 'Cuota #13', due: '05 Dic 2026', amount: '$620.000' });
  expect(vm.payments().map((row) => row.title)).toEqual(['Cuota #12', 'Cuota #11', 'Cuota #10', 'Cuota #9']);
  expect(vm.payments()[0]).toEqual({ title: 'Cuota #12', date: '05 Nov 2026', amount: '$620.000' });
});

test('has no loan for an unknown id', () => {
  vm.id.set('no-existe');

  expect(vm.loan()).toBeUndefined();
  expect(vm.nextInstallment()).toBeUndefined();
  expect(vm.payments()).toEqual([]);
  vm.openEdit();
  vm.openPayment();
  vm.openRemove();
  expect([vm.form.visible(), vm.paying(), vm.removing()]).toEqual([false, false, false]);
});

test('the payment panel opens and both ways out close it, leaving the data as it was', () => {
  vm.openPayment();
  expect(vm.paying()).toBe(true);

  vm.confirmPayment();
  expect(vm.paying()).toBe(false);
  vm.openPayment();
  vm.closePayment();
  expect(vm.paying()).toBe(false);

  expect(vm.pending()).toBe('$14.200.000');
  expect(vm.nextInstallment()?.title).toBe('Cuota #13');
  expect(vm.payments()).toHaveLength(4);
});

test('the edit panel opens with the current values and a valid save leaves the data as it was', () => {
  vm.openEdit();
  expect(vm.form.visible()).toBe(true);
  expect(vm.form.bank()).toBe('Bancolombia');

  vm.form.installment.set('700000');
  expect(vm.form.submit()).toBe(true);

  expect(vm.form.visible()).toBe(false);
  expect(vm.installment()).toBe('$620.000');
});

test('the delete dialog names the bank, cancel closes it and nothing navigates', () => {
  vm.id.set('davivienda');
  vm.openRemove();

  expect(vm.removing()).toBe(true);
  expect(vm.removeMessage()).toContain('Davivienda');
  vm.closeRemove();
  expect(vm.removing()).toBe(false);
  expect(back).not.toHaveBeenCalled();
  expect(reset).not.toHaveBeenCalled();
});

test('confirming the delete closes the dialog and goes back, keeping the data', () => {
  vm.openRemove();

  vm.confirmRemove();

  expect(vm.removing()).toBe(false);
  expect(back).toHaveBeenCalledTimes(1);
  expect(vm.loan()?.bank).toBe('Bancolombia');
});

test('back pops the stack when there is history behind the page', () => {
  vm.back();

  expect(back).toHaveBeenCalledTimes(1);
  expect(reset).not.toHaveBeenCalled();
});

test('back falls back to the loans list when the page is the first entry, as after a deep link', () => {
  previous = null;

  vm.back();

  expect(reset).toHaveBeenCalledWith('/prestamos');
  expect(back).not.toHaveBeenCalled();
});
