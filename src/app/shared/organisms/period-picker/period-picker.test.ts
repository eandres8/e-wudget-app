import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { Period } from '@src/app/core/entities/period.ts';
import { PeriodPicker } from '@src/app/shared/organisms/period-picker/period-picker.ts';

const inputs = {
  period: Period.from(2026, 11),
  earliest: Period.from(2025, 8),
  latest: Period.from(2026, 11),
};

test('shows the period and steps between months', async () => {
  const previous = vi.fn();
  const next = vi.fn();
  await render(PeriodPicker, { inputs, on: { previous, next } });
  const user = userEvent.setup();
  expect(screen.getByText('Noviembre 2026')).toBeTruthy();

  await user.press(screen.getByRole('button', { name: 'Mes anterior' }));
  await user.press(screen.getByRole('button', { name: 'Mes siguiente' }));

  expect(previous).toHaveBeenCalledOnce();
  expect(next).not.toHaveBeenCalled();
});

test('the arrows stop at the first month with data', async () => {
  await render(PeriodPicker, { inputs: { ...inputs, period: Period.from(2025, 8) } });
  expect(screen.getByRole('button', { name: 'Mes anterior' }).props.accessibilityState).toMatchObject({
    disabled: true,
  });
});

test('picks a month of the previous year', async () => {
  const picked = vi.fn();
  await render(PeriodPicker, { inputs, on: { picked } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Noviembre 2026' }));
  await user.press(screen.getByRole('button', { name: 'Año anterior' }));
  expect(screen.getByText('2025')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Dic' }));

  expect(picked).toHaveBeenCalledOnce();
  expect(picked.mock.calls[0][0].label).toBe('Diciembre 2025');
  expect(screen.queryByText('Ir al mes actual')).toBeNull();
});

test('goes to the current month and closes', async () => {
  const current = vi.fn();
  await render(PeriodPicker, { inputs: { ...inputs, period: Period.from(2026, 9) }, on: { current } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Septiembre 2026' }));
  await user.press(screen.getByRole('button', { name: 'Ir al mes actual' }));

  expect(current).toHaveBeenCalledOnce();
  expect(screen.queryByText('Cerrar')).toBeNull();
});

test('closes without changing anything', async () => {
  const picked = vi.fn();
  await render(PeriodPicker, { inputs, on: { picked } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Noviembre 2026' }));
  await user.press(screen.getByRole('button', { name: 'Cerrar' }));

  expect(picked).not.toHaveBeenCalled();
  expect(screen.queryByText('Cerrar')).toBeNull();
});

test('months out of range and years beyond the limits are disabled', async () => {
  await render(PeriodPicker, { inputs: { ...inputs, period: Period.from(2025, 9), earliest: Period.from(2025, 8) } });
  const user = userEvent.setup();
  await user.press(screen.getByRole('button', { name: 'Septiembre 2025' }));

  expect(screen.getByRole('button', { name: 'Jul' }).props.accessibilityState).toMatchObject({ disabled: true });
  expect(screen.getByRole('button', { name: 'Ago' }).props.accessibilityState).toMatchObject({ disabled: false });
  expect(screen.getByRole('button', { name: 'Año anterior' }).props.accessibilityState).toMatchObject({
    disabled: true,
  });

  await user.press(screen.getByRole('button', { name: 'Año siguiente' }));
  expect(screen.getByRole('button', { name: 'Dic' }).props.accessibilityState).toMatchObject({ disabled: true });
  expect(screen.getByRole('button', { name: 'Año siguiente' }).props.accessibilityState).toMatchObject({
    disabled: true,
  });
});
