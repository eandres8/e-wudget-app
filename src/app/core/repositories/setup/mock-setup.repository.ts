import { Injectable } from '@angular/core';

import type { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** In-memory setup, for tests and previews. Starts as not completed. */
@Injectable()
export class MockSetupRepository extends SetupRepository {
  private completed = false;
  saved: InitialSetup | undefined;

  async isCompleted(): Promise<Result<boolean>> {
    return Result.ok(this.completed);
  }

  async complete(setup: InitialSetup): Promise<Result<void>> {
    this.saved = setup;
    this.completed = true;
    return Result.ok(undefined);
  }
}
