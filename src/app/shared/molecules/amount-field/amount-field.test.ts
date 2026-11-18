import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';

test('renders amount-field', async () => {
  const view = await render(AmountField, { inputs: {} });
  expect(view).toBeTruthy();
});
