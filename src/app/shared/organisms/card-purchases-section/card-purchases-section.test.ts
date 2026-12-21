import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import {
  CardPurchaseRow,
  CardPurchasesSection,
} from '@src/app/shared/organisms/card-purchases-section/card-purchases-section.ts';

const rows: readonly CardPurchaseRow[] = [
  { id: 'a', description: 'MacBook Air M3', date: '12 Jun 2026', progress: 'Cuota 7 de 12', total: '$4.560.000', installment: '$380.000 / mes', paid: false },
  { id: 'b', description: 'Tiquetes Avianca', date: '20 Nov 2026', progress: 'Cuota 1 de 6', total: '$1.140.000', installment: '$190.000 / mes', paid: false },
];

test('shows the heading with the count and one row per purchase, in order', async () => {
  await render(CardPurchasesSection, { inputs: { rows } });

  expect(screen.getByText('Compras y Cuotas · 2')).toBeTruthy();
  const names = screen.getAllByText(/^(MacBook Air M3|Tiquetes Avianca)$/).map((node) => node.children[0].props.text);
  expect(names).toEqual(['MacBook Air M3', 'Tiquetes Avianca']);
});

test('says there are no purchases and keeps the add action', async () => {
  await render(CardPurchasesSection, { inputs: { rows: [] } });

  expect(screen.getByText('No hay compras en esta tarjeta')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Agregar compra' })).toBeTruthy();
});

test('says the purchases could not be read, in place of the rows', async () => {
  await render(CardPurchasesSection, { inputs: { rows, failed: true } });

  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByText('No se pudieron cargar las compras.')).toBeTruthy();
  expect(screen.queryByText('MacBook Air M3')).toBeNull();
  expect(screen.queryByText('No hay compras en esta tarjeta')).toBeNull();
});

test('emits add, and the id of the purchase to edit or delete', async () => {
  const add = vi.fn();
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CardPurchasesSection, { inputs: { rows }, on: { add, edit, remove } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Agregar compra' }));
  await user.press(screen.getByRole('button', { name: 'Editar Tiquetes Avianca' }));
  await user.press(screen.getByRole('button', { name: 'Eliminar MacBook Air M3' }));

  expect(add).toHaveBeenCalledTimes(1);
  expect(edit).toHaveBeenCalledExactlyOnceWith('b');
  expect(remove).toHaveBeenCalledExactlyOnceWith('a');
});
