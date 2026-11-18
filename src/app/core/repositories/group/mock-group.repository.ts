import { Injectable } from '@angular/core';

import { Group } from '@src/app/core/entities/group.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';

/** Mock data until the real source exists. */
@Injectable()
export class MockGroupRepository extends GroupRepository {
  async all(): Promise<Result<readonly Group[]>> {
    return Result.ok([
      new Group('home', 'Mi Casa', 'Residencia', 'home'),
      new Group('family', 'Familia', 'Casa Padres', 'family_restroom'),
      new Group('rental', 'Arriendo', 'Apto 302', 'apartment'),
    ]);
  }
}
