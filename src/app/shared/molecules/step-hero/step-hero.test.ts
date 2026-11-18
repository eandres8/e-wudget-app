import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { StepHero } from '@src/app/shared/molecules/step-hero/step-hero.ts';

test('renders step-hero', async () => {
  const view = await render(StepHero, { inputs: { icon: 'home_work', title: '¿Qué lugares administras?', description: 'Selecciona' } });
  expect(screen.getByText('¿Qué lugares administras?')).toBeTruthy();
  expect(screen.getByText('Selecciona')).toBeTruthy();
});
