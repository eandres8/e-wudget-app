import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { MonthGrid } from '@src/app/shared/molecules/month-grid/month-grid.ts';

test('shows the twelve months', async () => {
  await render(MonthGrid, { inputs: {} });
  for (const label of ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']) {
    expect(screen.getByText(label)).toBeTruthy();
  }
});

test('marks the selected month', async () => {
  await render(MonthGrid, { inputs: { selected: 11 } });
  expect(screen.getByRole('button', { name: 'Nov' }).props.accessibilityState).toMatchObject({ selected: true });
  expect(screen.getByRole('button', { name: 'Oct' }).props.accessibilityState).toMatchObject({ selected: false });
});

test('picks an enabled month and ignores a disabled one', async () => {
  const pick = vi.fn();
  await render(MonthGrid, { inputs: { disabledMonths: [1, 2] }, on: { pick } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Ene' }));
  expect(pick).not.toHaveBeenCalled();

  await user.press(screen.getByRole('button', { name: 'Mar' }));
  expect(pick).toHaveBeenCalledWith(3);
});
