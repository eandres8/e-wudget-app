import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { Checkbox } from '@src/app/shared/atoms/checkbox/checkbox.ts';

test('renders checkbox', async () => {
  const view = await render(Checkbox, { inputs: { checked: true } });
  expect(screen.getByText('check', { includeHiddenElements: true })).toBeTruthy();
});
