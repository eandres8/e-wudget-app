import { expect, test } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { ChipSelect } from '@src/app/shared/molecules/chip-select/chip-select.ts';

const options = ['Agua', 'Internet'].map((label) => ({ id: label.toLowerCase(), label, icon: 'bolt' }));

const chip = (name: string) => screen.getByRole('button', { name });
const isChosen = (name: string) => (chip(name).props['accessibilityState'] as { selected: boolean }).selected;

test('starts with none chosen and chooses one with a press', async () => {
  await render(ChipSelect, { inputs: { options } });
  expect([isChosen('Agua'), isChosen('Internet')]).toEqual([false, false]);

  await userEvent.setup().press(chip('Agua'));

  expect([isChosen('Agua'), isChosen('Internet')]).toEqual([true, false]);
});

test('choosing another leaves only that one', async () => {
  await render(ChipSelect, { inputs: { options, selected: 'agua' } });

  await userEvent.setup().press(chip('Internet'));

  expect([isChosen('Agua'), isChosen('Internet')]).toEqual([false, true]);
});

test('pressing the chosen one clears it', async () => {
  await render(ChipSelect, { inputs: { options, selected: 'agua' } });

  await userEvent.setup().press(chip('Agua'));

  expect([isChosen('Agua'), isChosen('Internet')]).toEqual([false, false]);
});

test('shows the hint it is given', async () => {
  await render(ChipSelect, { inputs: { options, hint: 'Elige uno' } });

  expect(screen.getByText('Elige uno')).toBeTruthy();
});
