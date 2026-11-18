import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

test('renders icon-badge', async () => {
  const view = await render(IconBadge, { inputs: { icon: 'bolt', tone: 'danger' } });
  expect(screen.getByText('bolt', { includeHiddenElements: true })).toBeTruthy();
});
