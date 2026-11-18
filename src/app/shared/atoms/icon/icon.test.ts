import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

test('renders icon', async () => {
  const view = await render(Icon, { inputs: { name: 'home' } });
  expect(screen.getByText('home', { includeHiddenElements: true })).toBeTruthy();
});
