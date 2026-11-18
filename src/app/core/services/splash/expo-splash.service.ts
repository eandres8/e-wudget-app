import { Injectable } from '@angular/core';
import * as SplashScreen from 'expo-splash-screen';

import { SplashService } from '@src/app/core/services/splash/splash.service.ts';
import { attempt } from '@src/app/core/utils/attempt.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** `SplashService` over `expo-splash-screen`. */
@Injectable()
export class ExpoSplashService extends SplashService {
  hide(): Promise<Result<void>> {
    return attempt(() => SplashScreen.hideAsync());
  }
}
