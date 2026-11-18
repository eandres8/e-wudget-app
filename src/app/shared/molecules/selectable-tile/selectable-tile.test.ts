import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { SelectableTile } from '@src/app/shared/molecules/selectable-tile/selectable-tile.ts';

test('renders selectable-tile', async () => {
  const view = await render(SelectableTile, { inputs: { icon: 'bolt', title: 'Luz' } });
  expect(screen.getByText('Luz')).toBeTruthy();
});
