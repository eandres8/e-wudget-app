import type { Place } from './place.ts';

/** Port: the places a movement can be registered against. */
export abstract class PlaceRepository {
  abstract all(): Promise<readonly Place[]>;
}
