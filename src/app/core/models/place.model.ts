import { Place } from '@src/app/core/entities/place.ts';

/** A place as it is stored: plain columns, not yet an entity. */
export interface PlaceModel {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export function toPlace(model: PlaceModel): Place {
  return new Place(model.id, model.name, model.description, model.icon);
}
