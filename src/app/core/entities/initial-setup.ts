import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Group } from '@src/app/core/entities/group.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Aggregate root: what the user chose the first time they opened the app - the groups they
 * manage and the services they pay each month. It is born valid or not at all.
 */
export class InitialSetup {
  private constructor(
    readonly groups: readonly Group[],
    readonly services: readonly MonthlyService[],
  ) {}

  static create(
    groups: readonly Group[],
    services: readonly MonthlyService[],
  ): Result<InitialSetup> {
    if (groups.length === 0) return Result.fail(new Error('Choose at least one group'));
    if (hasBlankName(groups) || hasBlankName(services)) {
      return Result.fail(new Error('Every group and service needs a name'));
    }
    if (hasDuplicateId(groups) || hasDuplicateId(services)) {
      return Result.fail(new Error('A group or service is repeated'));
    }
    return Result.ok(new InitialSetup([...groups], [...services]));
  }
}

const hasBlankName = (items: readonly { name: string }[]): boolean =>
  items.some((item) => item.name.trim() === '');

const hasDuplicateId = (items: readonly { id: string }[]): boolean =>
  new Set(items.map((item) => item.id)).size !== items.length;
