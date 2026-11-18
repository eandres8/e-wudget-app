import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { DashboardTemplate } from '@src/app/shared/templates/dashboard-template/dashboard-template.ts';

test('renders dashboard-template', async () => {
  const view = await render(DashboardTemplate, { inputs: {} });
  expect(view).toBeTruthy();
});
