import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';

test('renders text-field', async () => {
  const view = await render(TextField, { inputs: { label: 'Concepto', placeholder: 'Ej. Enel' } });
  expect(view).toBeTruthy();
});

test('capitalises sentences and corrects by default, as before', async () => {
  await render(TextField, { inputs: { label: 'Concepto' } });

  const field = screen.getByLabelText('Concepto');
  expect(field.props['autoCapitalize']).toBe('sentences');
  expect(field.props['autoCorrect']).toBe(true);
});

test('passes its capitalisation and correction to the input', async () => {
  await render(TextField, { inputs: { label: 'Archivo', autoCapitalize: 'none', autoCorrect: false } });

  const field = screen.getByLabelText('Archivo');
  expect(field.props['autoCapitalize']).toBe('none');
  expect(field.props['autoCorrect']).toBe(false);
});
