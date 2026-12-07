import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** The database file on the device. Its Expo implementation loads a native module, so it is bound in `main.ts`. */
export abstract class DatabaseFileService {
  /** Deletes the database file called `name`, with its journal files. */
  abstract remove(name: string): Promise<Result<void>>;
}
