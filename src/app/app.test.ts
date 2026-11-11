import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { View } from '@ng-native/components';
import { compileCss, render, screen, userEvent } from '@ng-native/testing';
import { expect, test } from 'vitest';
import { App } from './app.ts';

test('counts taps', async () => {
  await render(App);

  await userEvent.setup().press(screen.getByRole('button', { name: 'Tapped 0 times' }));

  expect(screen.getByText('Tapped 1 times')).toBeTruthy();
});

@Component({
  selector: 'app-tailwind-probe',
  imports: [View],
  template: '<view testID="probe" class="bg-blue-500" />',
})
class TailwindProbe {}

test('applies a global stylesheet to utility classes', async () => {
  await render(TailwindProbe, {
    globalStyles: compileCss('.bg-blue-500 { background-color: rgb(43, 127, 255) }', 'global'),
  });

  expect(screen.getByTestId('probe').props['backgroundColor']).toBe('rgb(43, 127, 255)');
});

test('theme tokens follow the dark class', async () => {
  const theme = readFileSync(new URL('../theme.css', import.meta.url), 'utf8');
  expect(theme).toContain('--background: #f2f4f7');
  expect(theme).toMatch(/\.dark \{[^}]*--background: #0e1014/);
});
