import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { StatCell } from '@src/app/shared/molecules/stat-cell/stat-cell.ts';

test('renders stat-cell', async () => {
  await render(StatCell, { inputs: { label: 'Servicios', value: '5' } });
  expect(screen.getByText('Servicios')).toBeTruthy();
  expect(screen.getByText('5')).toBeTruthy();
});
