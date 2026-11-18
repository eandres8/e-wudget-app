import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { Place } from '@src/app/core/entities/place.ts';
import { PlacesStep } from '@src/app/shared/organisms/places-step/places-step.ts';

test('renders places-step', async () => {
  const view = await render(PlacesStep, { inputs: { places: [new Place('home', 'Mi Casa', 'Residencia', 'home')], selectedIds: new Set<string>() } });
  expect(screen.getByText('Mi Casa')).toBeTruthy();
});
