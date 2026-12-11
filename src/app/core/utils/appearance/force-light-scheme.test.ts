import { expect, test, vi } from 'vitest';
import { forceLightScheme } from '@src/app/core/utils/appearance/force-light-scheme.ts';

test('forces the light scheme', () => {
  const appearance = { setColorScheme: vi.fn() };

  forceLightScheme(appearance);

  expect(appearance.setColorScheme).toHaveBeenCalledExactlyOnceWith('light');
});
