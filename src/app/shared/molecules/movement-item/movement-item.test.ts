import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { MovementItem } from '@src/app/shared/molecules/movement-item/movement-item.ts';

const inputs = { concept: 'Pago Arriendo', icon: 'home', when: 'Hoy', amount: '-$850.000', detail: 'Arriendo' };

test('renders movement-item', async () => {
  await render(MovementItem, { inputs: { ...inputs, tags: ['Casa'] } });
  expect(screen.getByText('Pago Arriendo')).toBeTruthy();
  expect(screen.getByText('• Hoy')).toBeTruthy();
  expect(screen.getByText('-$850.000')).toBeTruthy();
  expect(screen.getByText('Arriendo')).toBeTruthy();
});

test('shows each tag the movement carries', async () => {
  await render(MovementItem, { inputs: { ...inputs, tags: ['Comida', 'Casa', 'Familia'] } });
  for (const tag of ['Comida', 'Casa', 'Familia']) expect(screen.getByText(tag)).toBeTruthy();
});

test('renders a movement without tags, complete and without errors', async () => {
  await render(MovementItem, { inputs });
  expect(screen.getByText('Pago Arriendo')).toBeTruthy();
  expect(screen.getByText('• Hoy')).toBeTruthy();
  expect(screen.getByText('-$850.000')).toBeTruthy();
});
