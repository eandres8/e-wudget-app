import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { SelectableRow } from '@src/app/shared/molecules/selectable-row/selectable-row.ts';

test('renders selectable-row', async () => {
  const view = await render(SelectableRow, { inputs: { icon: 'home', title: 'Mi Casa', subtitle: 'Residencia' } });
  expect(screen.getByText('Mi Casa')).toBeTruthy();
  expect(screen.getByText('Residencia')).toBeTruthy();
});
