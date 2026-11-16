import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Runs `task` and answers with its value, or with the error it threw, as a `Result`. */
export async function attempt<T>(task: () => Promise<T>): Promise<Result<T>> {
  try {
    return Result.ok(await task());
  } catch (failure) {
    return Result.fail(failure instanceof Error ? failure : new Error(String(failure)));
  }
}
