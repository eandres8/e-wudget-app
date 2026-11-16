import type { Place } from '@src/app/core/entities/place.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: the places a movement can be registered against. Answers with a `Result`. */
export abstract class PlaceRepository {
  abstract all(): Promise<Result<readonly Place[]>>;
}
