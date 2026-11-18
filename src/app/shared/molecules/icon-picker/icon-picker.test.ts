import { expect, test } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { IconPicker } from '@src/app/shared/molecules/icon-picker/icon-picker.ts';

test('marks the selected icon and changes it on press', async () => {
  const view = await render(IconPicker, { inputs: { icons: ['home', 'store'], selected: 'home' } });
  expect(screen.getByRole('button', { name: 'Icono home' }).props['accessibilityState']).toMatchObject({ selected: true });

  await userEvent.setup().press(screen.getByRole('button', { name: 'Icono store' }));
  expect(screen.getByRole('button', { name: 'Icono store' }).props['accessibilityState']).toMatchObject({ selected: true });
});
