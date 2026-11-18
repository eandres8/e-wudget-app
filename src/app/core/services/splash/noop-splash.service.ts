import { Injectable } from '@angular/core';

import { SplashService } from '@src/app/core/services/splash/splash.service.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Stands in for the native splash in tests, where there is none to hide. */
@Injectable()
export class NoopSplashService extends SplashService {
  async hide(): Promise<Result<void>> {
    return Result.ok(undefined);
  }
}
