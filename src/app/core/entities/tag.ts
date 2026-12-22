import { Result } from '@src/app/core/utils/types/result.type.ts';

/** Value object: a label a movement can carry ("Comida", "Casa"). The system's three are fixed. */
export class Tag {
  constructor(
    readonly id: string,
    readonly name: string,
    /** What the tag is for: "Gastos del hogar". */
    readonly description: string,
    /** Material Symbols name that illustrates the tag. */
    readonly icon: string,
    /** A system tag always exists and can be neither edited nor deleted. */
    readonly isSystem: boolean = false,
  ) {}

  /** A tag the user typed in: it needs a name, and is born with it trimmed. */
  static create(id: string, name: string, description: string, icon: string): Result<Tag> {
    if (name.trim() === '') return Result.fail(new Error('Ingresa un nombre'));
    return Result.ok(new Tag(id, name.trim(), description, icon));
  }

  equals(other: Tag): boolean {
    return this.id === other.id;
  }
}
