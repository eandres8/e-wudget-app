import { expect, test } from 'vitest';

import { NoopDatabaseFileService } from '@src/app/core/services/database-file/noop-database-file.service.ts';

test('removing a file answers ok', async () => {
  expect((await new NoopDatabaseFileService().remove()).isOk).toBe(true);
});
