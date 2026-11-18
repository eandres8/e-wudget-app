import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { Button } from '@src/app/shared/atoms/button/button.ts';

test('renders button', async () => {
  const view = await render(Button, { inputs: { label: 'Registrar', icon: 'check' } });
  expect(screen.getByText('Registrar')).toBeTruthy();
  expect(screen.getByText('check', { includeHiddenElements: true })).toBeTruthy();
});
