import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { QuickAction } from '@src/app/shared/molecules/quick-action/quick-action.ts';

test('renders quick-action', async () => {
  await render(QuickAction, { inputs: { icon: 'add', label: 'Registrar' } });
  expect(screen.getByText('Registrar')).toBeTruthy();
});

test('shows the badge only above zero', async () => {
  const view = await render(QuickAction, { inputs: { icon: 'tune', label: 'Filtros', badge: 0 } });
  expect(screen.queryByLabelText('Filtros activos')).toBeNull();

  await view.rerender({ inputs: { badge: 3 } });
  expect(screen.getByText('3')).toBeTruthy();
});

test('emits press', async () => {
  const press = vi.fn();
  await render(QuickAction, { inputs: { icon: 'add', label: 'Registrar' }, on: { press } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Registrar' }));

  expect(press).toHaveBeenCalledOnce();
});
