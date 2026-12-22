import { Injectable, computed, inject, signal } from '@angular/core';
import type { Tag } from '@src/app/core/entities/tag.ts';
import { MovementFilter, type KindFilter } from '@src/app/core/entities/movement-filter.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import type { KindOption } from '@src/app/shared/organisms/movement-filters/movement-filters.ts';
import { DashboardSessionViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard-session.view-model.ts';

/**
 * The state and actions of the filters sheet. The choices are a draft: only `apply` and `clear`
 * reach the session, and closing the sheet throws the draft away.
 */
@Injectable()
export class FiltersViewModel {
  private readonly ledger = inject(LedgerService);
  private readonly session = inject(DashboardSessionViewModel);

  readonly visible = signal(false);

  private readonly draft = signal(MovementFilter.none);
  private readonly allTags = signal<readonly Tag[]>([]);

  readonly kindOptions: readonly KindOption[] = [
    { value: 'all', label: 'Todos' },
    { value: 'income', label: 'Ingresos', dot: 'success' },
    { value: 'expense', label: 'Egresos', dot: 'danger' },
  ];

  readonly kind = computed<string>(() => this.draft().kind);
  /** The ids of the tags in the draft; none means every tag. */
  readonly tagIds = computed(() => this.draft().tagIds);
  /** Every tag the list can be filtered by, the system's included. */
  readonly tags = computed(() => this.allTags().map(({ id, name }) => ({ id, name })));

  /** Copies the applied filter into the draft and shows the sheet. */
  open(): void {
    this.draft.set(this.session.filter());
    this.visible.set(true);
    void this.loadTags();
  }

  chooseKind(kind: string): void {
    this.draft.update((current) => current.withKind(kind as KindFilter));
  }

  /** Marks the tag, or unmarks it when it already is. */
  toggleTag(id: string): void {
    this.draft.update((current) =>
      current.withTags(
        current.tagIds.includes(id) ? current.tagIds.filter((chosen) => chosen !== id) : [...current.tagIds, id],
      ),
    );
  }

  /** "Todas las etiquetas": no tag chosen. */
  clearTags(): void {
    this.draft.update((current) => current.withTags([]));
  }

  apply(): void {
    this.session.apply(this.draft());
    this.visible.set(false);
  }

  /** Throws the draft away. */
  close(): void {
    this.visible.set(false);
  }

  clear(): void {
    this.session.clearFilters();
    this.visible.set(false);
  }

  private async loadTags(): Promise<void> {
    const result = await this.ledger.filterableTags();
    if (result.isOk) this.allTags.set(result.data);
  }
}
