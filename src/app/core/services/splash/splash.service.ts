import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** The native splash screen, kept up from launch until the app knows what to show. */
export abstract class SplashService {
  abstract hide(): Promise<Result<void>>;
}
