import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { CustomEntryField } from '@src/app/shared/molecules/custom-entry-field/custom-entry-field.ts';

test('renders custom-entry-field', async () => {
  const view = await render(CustomEntryField, { inputs: { title: '¿Otra etiqueta?' } });
  expect(screen.getByText('¿Otra etiqueta?')).toBeTruthy();
});
