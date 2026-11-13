import { Injectable } from '@angular/core';

import { Place } from '../domain/place.ts';
import { PlaceRepository } from '../domain/place.repository.ts';

/** Mock data until the real source exists. */
@Injectable()
export class MockPlaceRepository extends PlaceRepository {
  async all(): Promise<readonly Place[]> {
    return [
      new Place('home', 'Mi Casa', 'Residencia', 'home'),
      new Place('family', 'Familia', 'Casa Padres', 'family_restroom'),
      new Place('rental', 'Arriendo', 'Apto 302', 'apartment'),
    ];
  }
}
