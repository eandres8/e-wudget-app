import type { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import type { UserProfile } from '@src/app/core/entities/user-profile.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Aggregate root: what the user chose the first time they opened the app - who they are, what
 * they call their database, the tags they manage and the services they pay each month. It is born valid or not at all.
 */
export class InitialSetup {
  private constructor(
    readonly profile: UserProfile,
    readonly alias: DatabaseAlias,
    readonly tags: readonly Tag[],
    readonly services: readonly MonthlyService[],
  ) {}

  static create(
    profile: UserProfile,
    alias: DatabaseAlias,
    tags: readonly Tag[],
    services: readonly MonthlyService[],
  ): Result<InitialSetup> {
    if (hasBlankName(tags) || hasBlankName(services)) {
      return Result.fail(new Error('Every tag and service needs a name'));
    }
    if (hasDuplicateId(tags) || hasDuplicateId(services)) {
      return Result.fail(new Error('A tag or service is repeated'));
    }
    return Result.ok(new InitialSetup(profile, alias, [...tags], [...services]));
  }
}

const hasBlankName = (items: readonly { name: string }[]): boolean =>
  items.some((item) => item.name.trim() === '');

const hasDuplicateId = (items: readonly { id: string }[]): boolean =>
  new Set(items.map((item) => item.id)).size !== items.length;
