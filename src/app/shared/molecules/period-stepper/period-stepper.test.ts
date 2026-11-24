import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { PeriodStepper } from '@src/app/shared/molecules/period-stepper/period-stepper.ts';

test('shows the period and steps both ways', async () => {
  const previous = vi.fn();
  const next = vi.fn();
  const toggle = vi.fn();
  await render(PeriodStepper, { inputs: { label: 'Noviembre 2026' }, on: { previous, next, toggle } });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Mes anterior' }));
  await user.press(screen.getByRole('button', { name: 'Mes siguiente' }));
  await user.press(screen.getByRole('button', { name: 'Noviembre 2026' }));

  expect(previous).toHaveBeenCalledOnce();
  expect(next).toHaveBeenCalledOnce();
  expect(toggle).toHaveBeenCalledOnce();
});

test('a disabled arrow does not step', async () => {
  const previous = vi.fn();
  const next = vi.fn();
  await render(PeriodStepper, {
    inputs: { label: 'Agosto 2026', previousDisabled: true, nextDisabled: true },
    on: { previous, next },
  });
  const user = userEvent.setup();

  await user.press(screen.getByRole('button', { name: 'Mes anterior' }));
  await user.press(screen.getByRole('button', { name: 'Mes siguiente' }));

  expect(previous).not.toHaveBeenCalled();
  expect(next).not.toHaveBeenCalled();
});
