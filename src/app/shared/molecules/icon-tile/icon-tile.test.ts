import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { IconTile } from '@src/app/shared/molecules/icon-tile/icon-tile.ts';

test('renders icon-tile', async () => {
  await render(IconTile, { inputs: { icon: 'database', badgeIcon: 'lock' } });
  expect(screen.getByText('database', { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByText('lock', { includeHiddenElements: true })).toBeTruthy();
});
