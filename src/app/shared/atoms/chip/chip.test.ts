import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { Chip } from '@src/app/shared/atoms/chip/chip.ts';

test('renders chip', async () => {
  const view = await render(Chip, { inputs: { label: 'Mi Casa' } });
  expect(screen.getByText('Mi Casa')).toBeTruthy();
});
