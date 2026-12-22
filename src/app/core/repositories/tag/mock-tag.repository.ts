import { Injectable } from '@angular/core';

import { systemTags } from '@src/app/core/constants/system-tags.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';

/** The user's tags in the mock data; the mock movements are tagged with these. */
export const mockHome = new Tag('home', 'Mi Casa', 'Residencia', 'home');
export const mockFamily = new Tag('family', 'Familia', 'Casa Padres', 'family_restroom');
export const mockRental = new Tag('rental', 'Arriendo', 'Apto 302', 'apartment');

/** In-memory tags, for tests and previews. */
@Injectable()
export class MockTagRepository extends TagRepository {
  private tags: readonly Tag[] = [mockHome, mockFamily, mockRental, ...systemTags];

  async all(): Promise<Result<readonly Tag[]>> {
    return Result.ok(this.tags);
  }

  async add(tag: Tag): Promise<Result<void>> {
    this.tags = [...this.tags.filter((current) => !current.isSystem), tag, ...systemTags];
    return Result.ok(undefined);
  }

  async update(tag: Tag): Promise<Result<void>> {
    this.tags = this.tags.map((current) => (!current.isSystem && current.equals(tag) ? tag : current));
    return Result.ok(undefined);
  }

  async remove(id: string): Promise<Result<void>> {
    this.tags = this.tags.filter((tag) => tag.isSystem || tag.id !== id);
    return Result.ok(undefined);
  }
}
