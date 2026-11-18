import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { SettingsPage } from '@src/app/ui/settings/view/settings-page/settings.page.ts';

test('shows the settings title', async () => {
  await render(SettingsPage);
  expect(screen.getByText('Ajustes')).toBeTruthy();
});
