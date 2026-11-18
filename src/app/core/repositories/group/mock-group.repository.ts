import { Injectable } from '@angular/core';

import { Group } from '@src/app/core/entities/group.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';

/** In-memory groups, for tests and previews. */
@Injectable()
export class MockGroupRepository extends GroupRepository {
  private groups: readonly Group[] = [
    new Group('home', 'Mi Casa', 'Residencia', 'home'),
    new Group('family', 'Familia', 'Casa Padres', 'family_restroom'),
    new Group('rental', 'Arriendo', 'Apto 302', 'apartment'),
  ];

  async all(): Promise<Result<readonly Group[]>> {
    return Result.ok(this.groups);
  }

  async add(group: Group): Promise<Result<void>> {
    this.groups = [...this.groups, group];
    return Result.ok(undefined);
  }

  async update(group: Group): Promise<Result<void>> {
    this.groups = this.groups.map((current) => (current.equals(group) ? group : current));
    return Result.ok(undefined);
  }

  async remove(id: string): Promise<Result<void>> {
    this.groups = this.groups.filter((group) => group.id !== id);
    return Result.ok(undefined);
  }
}
