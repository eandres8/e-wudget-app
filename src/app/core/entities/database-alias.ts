import { Result } from '@src/app/core/utils/types/result.type.ts';

export const DATABASE_ALIAS_MAX_LENGTH = 50;

export const DATABASE_ALIAS_EMPTY_MESSAGE = 'Escribe un nombre para la base de datos';
export const DATABASE_ALIAS_TOO_LONG_MESSAGE = `El nombre de la base admite máximo ${DATABASE_ALIAS_MAX_LENGTH} caracteres`;
export const DATABASE_ALIAS_INVALID_MESSAGE =
  'Solo se permiten letras sin tilde ni ñ, números y espacios';

/**
 * Value object: the name the user gave their database. It is a label, not the physical file:
 * trimmed, ASCII letters, digits and spaces only, each run of spaces turned into one `-`.
 */
export class DatabaseAlias {
  /** What installs made before the alias existed show. */
  static readonly default = new DatabaseAlias('ewudget');

  private constructor(readonly value: string) {}

  get fileName(): string {
    return `${this.value}.db`;
  }

  static create(raw: string): Result<DatabaseAlias> {
    const trimmed = raw.trim();
    if (trimmed === '') return Result.fail(new Error(DATABASE_ALIAS_EMPTY_MESSAGE));
    if (trimmed.length > DATABASE_ALIAS_MAX_LENGTH) {
      return Result.fail(new Error(DATABASE_ALIAS_TOO_LONG_MESSAGE));
    }
    if (!/^[A-Za-z0-9 ]+$/.test(trimmed)) {
      return Result.fail(new Error(DATABASE_ALIAS_INVALID_MESSAGE));
    }
    return Result.ok(new DatabaseAlias(trimmed.replace(/ +/g, '-')));
  }
}
