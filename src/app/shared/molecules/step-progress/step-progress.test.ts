import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { StepProgress } from '@src/app/shared/molecules/step-progress/step-progress.ts';

test('renders step-progress', async () => {
  const view = await render(StepProgress, { inputs: { step: 1, total: 2 } });
  expect(screen.getByText('Paso 1 de 2')).toBeTruthy();
});
