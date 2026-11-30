import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { MovementItem } from '@src/app/shared/molecules/movement-item/movement-item.ts';

test('renders movement-item', async () => {
  const view = await render(MovementItem, { inputs: { concept: 'Pago Arriendo', icon: 'home', group: 'Mi Casa', when: 'Hoy', amount: '-$850.000', detail: 'Arriendo' } });
  expect(screen.getByText('Pago Arriendo')).toBeTruthy();
  expect(screen.getByText('• Hoy')).toBeTruthy();
  expect(screen.getByText('-$850.000')).toBeTruthy();
  expect(screen.getByText('Arriendo')).toBeTruthy();
});
