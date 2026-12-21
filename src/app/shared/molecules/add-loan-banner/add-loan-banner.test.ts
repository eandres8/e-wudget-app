import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { AddLoanBanner } from '@src/app/shared/molecules/add-loan-banner/add-loan-banner.ts';

test('emits press when the banner is pressed', async () => {
  const press = vi.fn();
  await render(AddLoanBanner, { on: { press } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Registrar nuevo préstamo' }));

  expect(press).toHaveBeenCalledTimes(1);
});

test('says what it is given, for the list it closes', async () => {
  await render(AddLoanBanner, { inputs: { label: 'Agregar tarjeta de crédito' } });

  expect(screen.getByRole('button', { name: 'Agregar tarjeta de crédito' })).toBeTruthy();
  expect(screen.queryByText('Registrar nuevo préstamo')).toBeNull();
});
