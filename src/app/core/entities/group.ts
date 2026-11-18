import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Value object: a property the money belongs to ("Mi Casa", "Apto 302"). */
export class Group {
  constructor(
    readonly id: string,
    readonly name: string,
    /** What kind of group it is: "Residencia", "Casa Padres". */
    readonly description: string,
    /** Material Symbols name that illustrates the group. */
    readonly icon: string,
  ) {}

  /** A group the user typed in: it needs a name, and is born with it trimmed. */
  static create(id: string, name: string, description: string, icon: string): Result<Group> {
    if (name.trim() === '') return Result.fail(new Error('Ingresa un nombre'));
    return Result.ok(new Group(id, name.trim(), description, icon));
  }

  equals(other: Group): boolean {
    return this.id === other.id;
  }
}
