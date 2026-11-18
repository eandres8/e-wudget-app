import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { QuickAction } from '@src/app/shared/molecules/quick-action/quick-action.ts';

test('renders quick-action', async () => {
  const view = await render(QuickAction, { inputs: { icon: 'add', label: 'Registrar' } });
  expect(screen.getByText('Registrar')).toBeTruthy();
});
