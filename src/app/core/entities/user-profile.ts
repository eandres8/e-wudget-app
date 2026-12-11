import { Result } from '@src/app/core/utils/types/result.type.ts';

export const USER_NAME_MAX_LENGTH = 50;
export const USER_NAME_EMPTY_MESSAGE = 'Escribe tu nombre o alias';
export const USER_NAME_TOO_LONG_MESSAGE = `Tu nombre admite máximo ${USER_NAME_MAX_LENGTH} caracteres`;

/** Value object: who is using the app. */
export class UserProfile {
  /** Public so the stored row and the mocks can build one; `create` is the way for what a person types. */
  constructor(readonly fullName: string) {}

  static create(raw: string): Result<UserProfile> {
    const name = raw.trim();
    if (name === '') return Result.fail(new Error(USER_NAME_EMPTY_MESSAGE));
    if (name.length > USER_NAME_MAX_LENGTH) return Result.fail(new Error(USER_NAME_TOO_LONG_MESSAGE));
    return Result.ok(new UserProfile(name));
  }
}
