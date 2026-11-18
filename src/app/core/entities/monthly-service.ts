import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Value object: something the user pays every month ("Agua", "Internet", "Netflix"). */
export class MonthlyService {
  constructor(
    readonly id: string,
    readonly name: string,
    /** Material Symbols name that illustrates the service. */
    readonly icon: string,
  ) {}

  /** A service the user typed in: it needs a name, and is born with it trimmed. */
  static create(id: string, name: string, icon: string): Result<MonthlyService> {
    if (name.trim() === '') return Result.fail(new Error('Ingresa un nombre'));
    return Result.ok(new MonthlyService(id, name.trim(), icon));
  }

  equals(other: MonthlyService): boolean {
    return this.id === other.id;
  }
}
