import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { QuickActions } from '@src/app/shared/organisms/quick-actions/quick-actions.ts';

test('renders quick-actions', async () => {
  const view = await render(QuickActions, { inputs: {} });
  expect(view).toBeTruthy();
});
