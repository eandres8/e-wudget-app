import type { Movement } from '@src/app/core/entities/movement.ts';

export type KindFilter = 'all' | 'income' | 'expense';

/** Value object: which movements of a period to keep, by kind and by group. Immutable. */
export class MovementFilter {
  static readonly none = new MovementFilter('all', undefined);

  constructor(
    readonly kind: KindFilter,
    /** The group name, or undefined for every group. */
    readonly group: string | undefined,
  ) {}

  /** How many criteria narrow the list: 0, 1 or 2. */
  get activeCount(): number {
    return (this.kind !== 'all' ? 1 : 0) + (this.group !== undefined ? 1 : 0);
  }

  get isActive(): boolean {
    return this.activeCount > 0;
  }

  withKind(kind: KindFilter): MovementFilter {
    return new MovementFilter(kind, this.group);
  }

  withGroup(group: string | undefined): MovementFilter {
    return new MovementFilter(this.kind, group);
  }

  matches(movement: Movement): boolean {
    if (this.kind !== 'all' && movement.kind !== this.kind) return false;
    return this.group === undefined || movement.group === this.group;
  }

  equals(other: MovementFilter): boolean {
    return this.kind === other.kind && this.group === other.group;
  }
}
