import { PlatformLocation } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { render, waitFor } from '@ng-native/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { LoanDetailViewModel } from '@src/app/ui/loans/viewmodel/loan-detail.view-model.ts';
import { LoanFormViewModel } from '@src/app/ui/loans/viewmodel/loan-form.view-model.ts';

@Component({ selector: 'detail-probe', template: '', providers: [LoanFormViewModel, LoanDetailViewModel] })
class Probe {
  readonly vm = inject(LoanDetailViewModel);
}

let back: ReturnType<typeof vi.fn>;
let reset: ReturnType<typeof vi.fn>;
let previous: string | null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
  back = vi.fn();
  reset = vi.fn(() => Promise.resolve(true));
  previous = '/prestamos';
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
  const repository = view.componentRef.injector.get(LoanRepository);
  const service = view.componentRef.injector.get(LoanService);
  return { vm, repository, service };
};

const failure = Result.fail(new Error('disk'));

test('derives the loan and its figures from the id', async () => {
  const { vm } = await open();

  expect(vm.loan()?.bank).toBe('Bancolombia');
  expect(vm.pending()).toBe('$14.200.000');
  expect(vm.nextInstallment()).toEqual({ title: 'Cuota #13', due: '05 Dic 2026', amount: '$620.000' });
  expect(vm.payments().map((row) => row.title)).toEqual(['Cuota #12', 'Cuota #11', 'Cuota #10', 'Cuota #9']);
  expect(vm.payments()[0]).toEqual({ title: 'Cuota #12', date: '05 Nov 2026', amount: '$620.000' });
});

test('has no loan for an unknown id, and opens nothing', async () => {
  const { vm } = await open('no-existe');

  expect(vm.status()).toBe('missing');
  vm.openEdit();
  vm.openPayment();
  vm.openClose();
  vm.openRemove();
  expect([vm.form.visible(), vm.paying(), vm.closing(), vm.removing()]).toEqual([false, false, false, false]);
});

test('says it could not read the loan', async () => {
  const { vm, repository } = await open();
  vi.spyOn(repository, 'byId').mockResolvedValue(failure);

  vm.id.set('davivienda');

  await waitFor(() => expect(vm.status()).toBe('error'));
});

test('suggests the balance after paying and records what the user states', async () => {
  const { vm } = await open();
  vm.openPayment();
  expect(vm.balance()).toBe('13580000');

  vm.balance.set('13700000');
  await vm.confirmPayment();

  expect(vm.paying()).toBe(false);
  expect(vm.pending()).toBe('$13.700.000');
  expect(vm.nextInstallment()?.title).toBe('Cuota #14');
  expect(vm.payments()[0].title).toBe('Cuota #13');
});

test('never suggests a balance below zero', async () => {
  const { vm, service } = await open();
  await service.edit('bancolombia', {
    bank: 'Bancolombia', label: '', principal: '20000000', term: '40', pending: '100', installment: '620000', dueDay: '5', nextInstallment: '13',
  });
  await waitFor(() => expect(vm.pending()).toBe('$100'));

  vm.openPayment();

  expect(vm.balance()).toBe('0');
});

test('confirming twice records one payment', async () => {
  const { vm } = await open();
  vm.openPayment();

  await Promise.all([vm.confirmPayment(), vm.confirmPayment()]);

  expect(vm.payments()).toHaveLength(5);
  expect(vm.paymentError()).toBe('');
});

test('an empty balance or a failed save keeps the panel open with the error', async () => {
  const { vm, repository } = await open();
  vm.openPayment();
  vm.balance.set('');
  await vm.confirmPayment();
  expect(vm.paymentError()).toBe('Ingresa el saldo después del pago');

  vi.spyOn(repository, 'recordPayment').mockResolvedValue(failure);
  vm.balance.set('1000');
  await vm.confirmPayment();

  expect(vm.paying()).toBe(true);
  expect(vm.paymentError()).toBe('No se pudo registrar el pago. Intenta de nuevo.');
  expect(vm.pending()).toBe('$14.200.000');
});

test('cancelling the payment changes nothing', async () => {
  const { vm } = await open();
  vm.openPayment();

  vm.closePayment();

  expect(vm.paying()).toBe(false);
  expect(vm.payments()).toHaveLength(4);
});

test('a saved edit shows on the detail, leaving the payments made', async () => {
  const { vm } = await open();
  vm.openEdit();
  vm.form.installment.set('700000');

  await vm.form.submit();

  await waitFor(() => expect(vm.installment()).toBe('$700.000'));
  expect(vm.payments()[0].amount).toBe('$620.000');
});

test('closing names the bank and what stays, then goes back', async () => {
  const { vm, service } = await open('bogota');
  vm.openClose();
  expect(vm.closeMessage()).toContain('Banco de Bogotá');
  expect(vm.closeDetails()).toEqual([
    { label: 'Saldo pendiente', value: '$2.600.000' },
    { label: 'Pagos que se conservan', value: '2 pagos' },
  ]);

  await vm.confirmClose();

  expect(back).toHaveBeenCalledTimes(1);
  const closed = await service.loan('bogota');
  expect(closed.isOk && closed.data?.loan.isClosed).toBe(true);
});

test('cancelling the close keeps the loan open', async () => {
  const { vm } = await open();
  vm.openClose();

  vm.closeClose();

  expect(vm.closing()).toBe(false);
  expect(vm.editable()).toBe(true);
  expect(back).not.toHaveBeenCalled();
});

test('a closed loan offers no edit, payment or close', async () => {
  const { vm, service } = await open();
  await service.close('bancolombia');
  await waitFor(() => expect(vm.loanStatus()).toBe('closed'));

  vm.openEdit();
  vm.openPayment();
  vm.openClose();

  expect(vm.nextInstallment()).toBeUndefined();
  expect([vm.editable(), vm.form.visible(), vm.paying(), vm.closing()]).toEqual([false, false, false, false]);
});

test('the delete dialog says what will be lost', async () => {
  const { vm } = await open();

  vm.openRemove();

  expect(vm.removeDetails()).toEqual([
    { label: 'Banco', value: 'Bancolombia' },
    { label: 'Label', value: 'Crédito de libre inversión' },
    { label: 'Saldo pendiente', value: '$14.200.000' },
    { label: 'Pagos que se borrarán', value: '4 pagos' },
    { label: 'Total de esos pagos', value: '$2.480.000' },
  ]);
  expect(vm.removeMessage()).toContain('saldos de los meses');
});

test('without payments it does not mention other months', async () => {
  const { vm, service } = await open();
  const added = await service.register({
    bank: 'BBVA', label: '', principal: '1000', term: '12', pending: '1000', installment: '100', dueDay: '10', nextInstallment: '',
  });
  vm.id.set(added.isOk ? added.data.id : '');
  await waitFor(() => expect(vm.loan()?.bank).toBe('BBVA'));

  expect(vm.removeDetails()).toContainEqual({ label: 'Pagos que se borrarán', value: '0 pagos' });
  expect(vm.removeMessage()).not.toContain('meses');
});

test('deleting removes the loan and goes back, without saying it was not found', async () => {
  const { vm, service } = await open();
  vm.openRemove();

  await vm.confirmRemove();

  expect(back).toHaveBeenCalledTimes(1);
  expect(vm.removing()).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(vm.status()).toBe('ready');
  expect(await service.loan('bancolombia')).toEqual(Result.ok(undefined));
});

test('a failed delete keeps the dialog open with the error', async () => {
  const { vm, repository } = await open();
  vi.spyOn(repository, 'remove').mockResolvedValue(failure);
  vm.openRemove();

  await vm.confirmRemove();

  expect(vm.removing()).toBe(true);
  expect(vm.removeError()).toBe('No se pudo eliminar el préstamo. Intenta de nuevo.');
  expect(back).not.toHaveBeenCalled();
});

test('back pops the stack when there is history behind the page', async () => {
  const { vm } = await open();

  vm.back();

  expect(back).toHaveBeenCalledTimes(1);
  expect(reset).not.toHaveBeenCalled();
});

test('back falls back to the loans list when the page is the first entry, as after a deep link', async () => {
  const { vm } = await open();
  previous = null;

  vm.back();

  expect(reset).toHaveBeenCalledWith('/prestamos');
  expect(back).not.toHaveBeenCalled();
});
