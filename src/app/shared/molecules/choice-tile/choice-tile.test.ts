import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { ChoiceTile } from '@src/app/shared/molecules/choice-tile/choice-tile.ts';

test('renders choice-tile', async () => {
  const view = await render(ChoiceTile, { inputs: { icon: 'home', label: 'Mi Casa', caption: 'Residencia' } });
  expect(screen.getByText('Mi Casa')).toBeTruthy();
  expect(screen.getByText('Residencia')).toBeTruthy();
});
