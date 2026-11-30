import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { PaymentHistory, PaymentRow } from '@src/app/shared/organisms/payment-history/payment-history.ts';

const row = (n: number): PaymentRow => ({ title: `Cuota #${n}`, date: '05 Nov 2026', amount: '$620.000' });

test('counts the installments in the plural and keeps their order', async () => {
  await render(PaymentHistory, { inputs: { payments: [row(12), row(11), row(10), row(9)] } });

  expect(screen.getByText('Pagos de cuotas realizados')).toBeTruthy();
  expect(screen.getByText('4 cuotas')).toBeTruthy();
  const order = screen.getAllByText(/^Cuota #\d+$/).map((node) => node.children[0].props.text);
  expect(order).toEqual(['Cuota #12', 'Cuota #11', 'Cuota #10', 'Cuota #9']);
});

test('counts a single installment in the singular', async () => {
  await render(PaymentHistory, { inputs: { payments: [row(1)] } });

  expect(screen.getByText('1 cuota')).toBeTruthy();
});

test('says there are no payments yet', async () => {
  await render(PaymentHistory, { inputs: { payments: [] } });

  expect(screen.getByText('0 cuotas')).toBeTruthy();
  expect(screen.getByText('Aún no hay pagos registrados')).toBeTruthy();
});
