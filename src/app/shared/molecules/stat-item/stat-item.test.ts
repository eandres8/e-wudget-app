import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { StatItem } from '@src/app/shared/molecules/stat-item/stat-item.ts';

test('renders stat-item', async () => {
  const view = await render(StatItem, { inputs: { icon: 'arrow_downward', label: 'Ingresos mes', value: '+$6,200,000' } });
  expect(screen.getByText('Ingresos mes')).toBeTruthy();
  expect(screen.getByText('+$6,200,000')).toBeTruthy();
});
