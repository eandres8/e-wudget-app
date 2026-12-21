import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CardPurchaseItem } from '@src/app/shared/molecules/card-purchase-item/card-purchase-item.ts';

const inputs = {
  description: 'MacBook Air M3',
  date: '12 Jun 2026',
  progress: 'Cuota 7 de 12',
  total: '$4.560.000',
  installment: '$380.000 / mes',
};

test('shows the description, the date with the installment, the total and the monthly figure', async () => {
  await render(CardPurchaseItem, { inputs });

  expect(screen.getByText('MacBook Air M3')).toBeTruthy();
  expect(screen.getByText('12 Jun 2026 · Cuota 7 de 12')).toBeTruthy();
  expect(screen.getByText('$4.560.000')).toBeTruthy();
  expect(screen.getByText('$380.000 / mes')).toBeTruthy();
  expect(screen.queryByText('Pagada')).toBeNull();
});

test('a purchase in one installment says so', async () => {
  await render(CardPurchaseItem, { inputs: { ...inputs, progress: '1 cuota (sin interés)' } });

  expect(screen.getByText('12 Jun 2026 · 1 cuota (sin interés)')).toBeTruthy();
});

test('a paid purchase shows "Pagada" instead of the monthly figure', async () => {
  await render(CardPurchaseItem, { inputs: { ...inputs, paid: true } });

  expect(screen.getByText('Pagada')).toBeTruthy();
  expect(screen.queryByText('$380.000 / mes')).toBeNull();
});

test('emits edit and remove from its actions', async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CardPurchaseItem, { inputs, on: { edit, remove } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Editar MacBook Air M3' }));
  await user.press(screen.getByRole('button', { name: 'Eliminar MacBook Air M3' }));

  expect(edit).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledTimes(1);
});
