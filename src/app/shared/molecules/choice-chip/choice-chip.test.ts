import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';

test('shows its label and whether it is selected', async () => {
  await render(ChoiceChip, { inputs: { label: 'Internet', selected: true } });

  expect(screen.getByRole('button', { name: 'Internet' }).props.accessibilityState).toMatchObject({ selected: true });
});

test('reports a press', async () => {
  const press = vi.fn();
  await render(ChoiceChip, { inputs: { label: 'Ingresos', dot: 'success' }, on: { press } });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Ingresos' }));

  expect(press).toHaveBeenCalledOnce();
});

test('a disabled chip reports no press and says so', async () => {
  const press = vi.fn();
  await render(ChoiceChip, { inputs: { label: 'Casa', disabled: true }, on: { press } });

  const chip = screen.getByRole('button', { name: 'Casa' });
  await userEvent.setup().press(chip);

  expect(press).not.toHaveBeenCalled();
  expect(chip.props.accessibilityState).toMatchObject({ disabled: true });
});
