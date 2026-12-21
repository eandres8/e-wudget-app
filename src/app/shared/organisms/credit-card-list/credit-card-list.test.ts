import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CreditCardList, CreditCardRow } from '@src/app/shared/organisms/credit-card-list/credit-card-list.ts';

const rows: readonly CreditCardRow[] = [
  { id: 'a', name: 'Bancolombia Black', network: 'visa', last4: '4821', cutoffDay: 15, dueDay: 2, used: '$2.450.000', available: '$5.550.000' },
  { id: 'b', name: 'Nu Mastercard', network: 'mastercard', last4: '0042', cutoffDay: 10, dueDay: 25, used: '$1.180.000', available: '$4.820.000' },
];

test('draws the heading and one row per card, in order', async () => {
  await render(CreditCardList, { inputs: { rows } });

  expect(screen.getByText('Mis tarjetas registradas')).toBeTruthy();
  const names = screen.getAllByText(/^(Bancolombia Black|Nu Mastercard)$/).map((node) => node.children[0].props.text);
  expect(names).toEqual(['Bancolombia Black', 'Nu Mastercard']);
  expect(screen.getByText('Mastercard •••• 0042')).toBeTruthy();
});

test('emits add from the "Nueva" action', async () => {
  const add = vi.fn();
  await render(CreditCardList, { inputs: { rows }, on: { add } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Nueva' }));

  expect(add).toHaveBeenCalledTimes(1);
});

test('emits add from the dashed button at the foot', async () => {
  const add = vi.fn();
  await render(CreditCardList, { inputs: { rows }, on: { add } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Agregar tarjeta de crédito' }));

  expect(add).toHaveBeenCalledTimes(1);
});

test('says there are no cards, keeping both ways to add one', async () => {
  await render(CreditCardList, { inputs: { rows: [] } });

  expect(screen.getByText('No tienes tarjetas registradas')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nueva' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Agregar tarjeta de crédito' })).toBeTruthy();
});

test('emits open with the id of the row pressed', async () => {
  const open = vi.fn();
  await render(CreditCardList, { inputs: { rows }, on: { open } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Nu Mastercard' }));

  expect(open).toHaveBeenCalledExactlyOnceWith('b');
});

test('shows no empty message when there are cards', async () => {
  await render(CreditCardList, { inputs: { rows } });

  expect(screen.queryByText('No tienes tarjetas registradas')).toBeNull();
});
