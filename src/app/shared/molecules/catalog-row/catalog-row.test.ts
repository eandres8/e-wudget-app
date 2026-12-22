import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { CatalogRow } from '@src/app/shared/molecules/catalog-row/catalog-row.ts';

test('shows the item and emits edit and remove', async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CatalogRow, {
    inputs: { icon: 'home', title: 'Mi Casa', subtitle: 'Residencia' },
    on: { edit, remove },
  });
  expect(screen.getByText('Mi Casa')).toBeTruthy();
  expect(screen.getByText('Residencia')).toBeTruthy();

  const user = userEvent.setup();
  await user.press(screen.getByRole('button', { name: 'Editar Mi Casa' }));
  await user.press(screen.getByRole('button', { name: 'Eliminar Mi Casa' }));
  expect(edit).toHaveBeenCalledOnce();
  expect(remove).toHaveBeenCalledOnce();
});

test('a locked item shows the system mark and offers neither edit nor remove', async () => {
  await render(CatalogRow, { inputs: { icon: 'account_balance', title: 'Préstamos', locked: true } });

  expect(screen.getByText('Préstamos')).toBeTruthy();
  expect(screen.getByText('Sistema')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar Préstamos' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Eliminar Préstamos' })).toBeNull();
});
