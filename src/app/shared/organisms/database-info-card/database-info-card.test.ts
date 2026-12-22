import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { DatabaseInfoCard } from '@src/app/shared/organisms/database-info-card/database-info-card.ts';

const info = new DatabaseInfo('ewudget.db', 151_552, 3, 5, 24, 4);

test('shows the file, its size and what it holds', async () => {
  await render(DatabaseInfoCard, { inputs: { info } });
  expect(screen.getByText('ewudget.db')).toBeTruthy();
  expect(screen.getByText('Almacenamiento local · 148 KB')).toBeTruthy();
  expect(screen.getByText('24')).toBeTruthy();
  expect(screen.getByText('Movimientos')).toBeTruthy();
});

test('counts the user\'s tags under "Etiquetas"', async () => {
  await render(DatabaseInfoCard, { inputs: { info } });
  expect(screen.getByText('Etiquetas')).toBeTruthy();
  expect(screen.getByText('3')).toBeTruthy();
  expect(screen.queryByText('Grupos')).toBeNull();
});

test('says whether it is protected', async () => {
  const { rerender } = await render(DatabaseInfoCard, { inputs: { info } });
  expect(screen.getByText('Sin contraseña')).toBeTruthy();

  await rerender({ inputs: { info, protected: true } });
  expect(screen.getByText('Protegida')).toBeTruthy();
});
