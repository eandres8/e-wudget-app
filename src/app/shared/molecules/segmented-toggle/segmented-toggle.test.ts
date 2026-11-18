import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { SegmentedToggle } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';

test('renders segmented-toggle', async () => {
  const view = await render(SegmentedToggle, { inputs: { options: [{ id: 'expense', label: 'Egreso' }, { id: 'income', label: 'Ingreso' }], selected: 'expense' } });
  expect(screen.getByText('Egreso')).toBeTruthy();
  expect(screen.getByText('Ingreso')).toBeTruthy();
});
