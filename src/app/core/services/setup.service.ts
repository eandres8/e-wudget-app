import { Injectable, inject } from '@angular/core';

import type { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** The first-run setup: whether it is done, and recording it. Answers with a `Result`, never throws. */
@Injectable()
export class SetupService {
  private readonly setups = inject(SetupRepository);

  isCompleted(): Promise<Result<boolean>> {
    return this.setups.isCompleted();
  }

  complete(setup: InitialSetup): Promise<Result<void>> {
    return this.setups.complete(setup);
  }
}
