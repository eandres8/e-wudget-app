import type { MovementKind } from '@src/app/core/entities/movement.ts';

/** Value object: what a movement was for ("Servicios", "Salario"). Belongs to one kind. */
export class MovementCategory {
  constructor(
    readonly id: string,
    readonly label: string,
    /** Material Symbols name that illustrates the category. */
    readonly icon: string,
    readonly kind: MovementKind,
  ) {}

  equals(other: MovementCategory): boolean {
    return this.id === other.id;
  }
}
