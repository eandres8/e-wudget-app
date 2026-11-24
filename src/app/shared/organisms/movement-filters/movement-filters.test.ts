import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { MovementFilters } from '@src/app/shared/organisms/movement-filters/movement-filters.ts';

const inputs = {
  kinds: [
    { value: 'all', label: 'Todos' },
    { value: 'income', label: 'Ingresos' },
    { value: 'expense', label: 'Egresos' },
  ],
  kind: 'all',
  groups: ['Mi Casa', 'Apto 302'],
};

test('offers every kind and every place', async () => {
  await render(MovementFilters, { inputs });
  for (const label of ['Todos', 'Ingresos', 'Egresos', 'Todos los lugares', 'Mi Casa', 'Apto 302']) {
    expect(screen.getByText(label)).toBeTruthy();
  }
});

test('marks the chosen kind and place', async () => {
  await render(MovementFilters, { inputs: { ...inputs, kind: 'expense', group: 'Mi Casa' } });

  expect(screen.getByRole('button', { name: 'Egresos' }).props.accessibilityState).toMatchObject({ selected: true });
  expect(screen.getByRole('checkbox', { name: 'Mi Casa' }).props.accessibilityState).toMatchObject({ checked: true });
  expect(screen.getByRole('checkbox', { name: 'Todos los lugares' }).props.accessibilityState).toMatchObject({
    checked: false,
  });
});

test('reports the kind and the place that were chosen', async () => {
  const kindChosen = vi.fn();
  const groupChosen = vi.fn();
  await render(MovementFilters, { inputs, on: { kindChosen, groupChosen } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Ingresos' }));
  await user.press(screen.getByRole('checkbox', { name: 'Apto 302' }));
  await user.press(screen.getByRole('checkbox', { name: 'Todos los lugares' }));

  expect(kindChosen).toHaveBeenCalledWith('income');
  expect(groupChosen).toHaveBeenNthCalledWith(1, 'Apto 302');
  expect(groupChosen).toHaveBeenNthCalledWith(2, undefined);
});

test('clears or applies', async () => {
  const cleared = vi.fn();
  const applied = vi.fn();
  await render(MovementFilters, { inputs, on: { cleared, applied } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Limpiar' }));
  await user.press(screen.getByRole('button', { name: 'Aplicar filtros' }));

  expect(cleared).toHaveBeenCalledOnce();
  expect(applied).toHaveBeenCalledOnce();
});
