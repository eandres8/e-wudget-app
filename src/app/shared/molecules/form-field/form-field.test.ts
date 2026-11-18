import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';

test('renders form-field', async () => {
  const view = await render(FormField, { inputs: { label: 'Concepto', hint: 'Obligatorio' } });
  expect(screen.getByText('Concepto')).toBeTruthy();
  expect(screen.getByText('Obligatorio')).toBeTruthy();
});
