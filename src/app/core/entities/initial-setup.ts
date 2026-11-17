import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Place } from '@src/app/core/entities/place.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/**
 * Aggregate root: what the user chose the first time they opened the app - the places they
 * manage and the services they pay each month. It is born valid or not at all.
 */
export class InitialSetup {
  private constructor(
    readonly places: readonly Place[],
    readonly services: readonly MonthlyService[],
  ) {}

  static create(
    places: readonly Place[],
    services: readonly MonthlyService[],
  ): Result<InitialSetup> {
    if (places.length === 0) return Result.fail(new Error('Choose at least one place'));
    if (hasBlankName(places) || hasBlankName(services)) {
      return Result.fail(new Error('Every place and service needs a name'));
    }
    if (hasDuplicateId(places) || hasDuplicateId(services)) {
      return Result.fail(new Error('A place or service is repeated'));
    }
    return Result.ok(new InitialSetup([...places], [...services]));
  }
}

const hasBlankName = (items: readonly { name: string }[]): boolean =>
  items.some((item) => item.name.trim() === '');

const hasDuplicateId = (items: readonly { id: string }[]): boolean =>
  new Set(items.map((item) => item.id)).size !== items.length;
