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
  tags: [
    { id: 'casa', name: 'Casa' },
    { id: 'comida', name: 'Comida' },
    { id: 'system-loan', name: 'Préstamos' },
  ],
};

const marked = (name: string) => (screen.getByRole('button', { name }).props['accessibilityState'] as { selected: boolean }).selected;

test('offers every kind and every tag, and "Todas las etiquetas"', async () => {
  await render(MovementFilters, { inputs });
  for (const label of ['Todos', 'Ingresos', 'Egresos', 'Todas las etiquetas', 'Casa', 'Comida', 'Préstamos']) {
    expect(screen.getByText(label)).toBeTruthy();
  }
});

test('with no tag chosen "Todas las etiquetas" is the marked one', async () => {
  await render(MovementFilters, { inputs });

  expect(marked('Todas las etiquetas')).toBe(true);
  expect(marked('Casa')).toBe(false);
});

test('marks the chosen kind and several tags at once', async () => {
  await render(MovementFilters, { inputs: { ...inputs, kind: 'expense', tagIds: ['casa', 'comida'] } });

  expect(marked('Egresos')).toBe(true);
  expect(marked('Casa')).toBe(true);
  expect(marked('Comida')).toBe(true);
  expect(marked('Préstamos')).toBe(false);
  expect(marked('Todas las etiquetas')).toBe(false);
});

test('reports the kind chosen and each tag toggled', async () => {
  const kindChosen = vi.fn();
  const tagToggled = vi.fn();
  const tagsCleared = vi.fn();
  await render(MovementFilters, { inputs, on: { kindChosen, tagToggled, tagsCleared } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Ingresos' }));
  await user.press(screen.getByRole('button', { name: 'Casa' }));
  await user.press(screen.getByRole('button', { name: 'Comida' }));
  await user.press(screen.getByRole('button', { name: 'Todas las etiquetas' }));

  expect(kindChosen).toHaveBeenCalledWith('income');
  expect(tagToggled).toHaveBeenNthCalledWith(1, 'casa');
  expect(tagToggled).toHaveBeenNthCalledWith(2, 'comida');
  expect(tagsCleared).toHaveBeenCalledOnce();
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
