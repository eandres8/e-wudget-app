import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { StatusBadge } from '@src/app/shared/atoms/status-badge/status-badge.ts';

// Tailwind classes are compiled away in the Node test layer, so the tone is checked by eye on a
// device; what a test can pin down is that every state is told by its word.
test.each([
  ['Al día', 'success'],
  ['Pendiente', 'warning'],
  ['En mora', 'danger'],
  ['Cerrado', 'neutral'],
] as const)('draws the word "%s" for the %s tone', async (label, tone) => {
  await render(StatusBadge, { inputs: { label, tone } });

  expect(screen.getByText(label)).toBeTruthy();
});
