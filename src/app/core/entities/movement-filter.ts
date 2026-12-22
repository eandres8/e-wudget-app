import type { Movement } from '@src/app/core/entities/movement.ts';

export type KindFilter = 'all' | 'income' | 'expense';

/** Value object: which movements of a period to keep, by kind and by tags. Immutable. */
export class MovementFilter {
  static readonly none = new MovementFilter('all', []);

  constructor(
    readonly kind: KindFilter,
    /** The ids of the tags wanted; empty means every tag. A movement with any of them passes. */
    readonly tagIds: readonly string[],
  ) {}

  /** How many criteria narrow the list: 0, 1 or 2. The tags count as one, however many. */
  get activeCount(): number {
    return (this.kind !== 'all' ? 1 : 0) + (this.tagIds.length > 0 ? 1 : 0);
  }

  get isActive(): boolean {
    return this.activeCount > 0;
  }

  withKind(kind: KindFilter): MovementFilter {
    return new MovementFilter(kind, this.tagIds);
  }

  withTags(tagIds: readonly string[]): MovementFilter {
    return new MovementFilter(this.kind, tagIds);
  }

  matches(movement: Movement): boolean {
    if (this.kind !== 'all' && movement.kind !== this.kind) return false;
    return this.tagIds.length === 0 || movement.tags.some((tag) => this.tagIds.includes(tag.id));
  }

  equals(other: MovementFilter): boolean {
    return (
      this.kind === other.kind &&
      this.tagIds.length === other.tagIds.length &&
      this.tagIds.every((id) => other.tagIds.includes(id))
    );
  }
}
