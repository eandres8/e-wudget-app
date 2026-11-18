import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { IconButton } from '@src/app/shared/molecules/icon-button/icon-button.ts';

test('renders icon-button', async () => {
  const view = await render(IconButton, { inputs: { icon: 'notifications', label: 'Notificaciones' } });
  expect(screen.getByText('notifications', { includeHiddenElements: true })).toBeTruthy();
});
