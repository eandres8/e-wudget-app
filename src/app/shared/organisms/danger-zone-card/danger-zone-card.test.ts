import { expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { DangerZoneCard } from '@src/app/shared/organisms/danger-zone-card/danger-zone-card.ts';

test('names the file and asks to delete it', async () => {
  const confirm = vi.fn();
  await render(DangerZoneCard, {
    inputs: { fileName: 'ewudget.db' },
    on: { confirm },
  });
  expect(screen.getByText(/ewudget\.db/)).toBeTruthy();

  await userEvent.setup().press(screen.getByRole('button', { name: 'Eliminar archivo SQLite' }));
  expect(confirm).toHaveBeenCalledOnce();
});
