import { Injectable } from '@angular/core';

import { Place } from '@src/app/core/entities/place.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { PlaceRepository } from '@src/app/core/repositories/place.repository.ts';

/** Mock data until the real source exists. */
@Injectable()
export class MockPlaceRepository extends PlaceRepository {
  async all(): Promise<Result<readonly Place[]>> {
    return Result.ok([
      new Place('home', 'Mi Casa', 'Residencia', 'home'),
      new Place('family', 'Familia', 'Casa Padres', 'family_restroom'),
      new Place('rental', 'Arriendo', 'Apto 302', 'apartment'),
    ]);
  }
}
