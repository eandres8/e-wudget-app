import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { OnboardingTemplate } from '@src/app/shared/templates/onboarding-template/onboarding-template.ts';

test('renders onboarding-template', async () => {
  const view = await render(OnboardingTemplate, { inputs: { step: 1, total: 2, primaryLabel: 'Continuar' } });
  expect(screen.getByText('Continuar')).toBeTruthy();
});
