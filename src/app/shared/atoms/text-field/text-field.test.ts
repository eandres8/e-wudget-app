import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';

test('renders text-field', async () => {
  const view = await render(TextField, { inputs: { label: 'Concepto', placeholder: 'Ej. Enel' } });
  expect(view).toBeTruthy();
});
