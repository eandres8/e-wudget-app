import { expect, test } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { TagPicker } from '@src/app/shared/molecules/tag-picker/tag-picker.ts';

const options = ['Casa', 'Comida', 'Familia', 'Ahorro'].map((label) => ({ id: label.toLowerCase(), label, icon: 'label' }));

const chip = (name: string) => screen.getByRole('button', { name });
const isMarked = (name: string) => (chip(name).props['accessibilityState'] as { selected: boolean }).selected;

test('marks and unmarks a tag with a press', async () => {
  await render(TagPicker, { inputs: { options } });
  const user = userEvent.setup();

  await user.press(chip('Casa'));
  expect(isMarked('Casa')).toBe(true);

  await user.press(chip('Casa'));
  expect(isMarked('Casa')).toBe(false);
});

test('marks three and refuses a fourth, saying the maximum is 3', async () => {
  await render(TagPicker, { inputs: { options } });
  const user = userEvent.setup();
  expect(screen.queryByText('Máximo 3 etiquetas')).toBeNull();

  for (const name of ['Casa', 'Comida', 'Familia']) await user.press(chip(name));
  await user.press(chip('Ahorro'));

  expect(isMarked('Ahorro')).toBe(false);
  expect(chip('Ahorro').props['accessibilityState']).toMatchObject({ disabled: true });
  expect(screen.getByText('Máximo 3 etiquetas')).toBeTruthy();
  expect(['Casa', 'Comida', 'Familia'].every(isMarked)).toBe(true);
});

test('unmarking one frees a place for another', async () => {
  await render(TagPicker, { inputs: { options, selected: ['casa', 'comida', 'familia'] } });
  const user = userEvent.setup();

  await user.press(chip('Comida'));
  await user.press(chip('Ahorro'));

  expect(['Casa', 'Familia', 'Ahorro'].every(isMarked)).toBe(true);
  expect(isMarked('Comida')).toBe(false);
});
