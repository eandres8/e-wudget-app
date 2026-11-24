import { Injectable, computed, inject, signal } from '@angular/core';
import { MovementFilter, type KindFilter } from '@src/app/core/entities/movement-filter.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import type { ToggleOption } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';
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
  private readonly places = signal<readonly string[]>([]);

  readonly kindOptions: readonly ToggleOption[] = [
    { value: 'all', label: 'Todos' },
    { value: 'income', label: 'Ingresos', icon: 'arrow_downward' },
    { value: 'expense', label: 'Egresos', icon: 'arrow_upward' },
  ];

  readonly kind = computed<string>(() => this.draft().kind);
  readonly group = computed(() => this.draft().group);
  readonly groups = this.places.asReadonly();

  /** Copies the applied filter into the draft and shows the sheet. */
  open(): void {
    this.draft.set(this.session.filter());
    this.visible.set(true);
    void this.loadGroups();
  }

  chooseKind(kind: string): void {
    this.draft.update((current) => current.withKind(kind as KindFilter));
  }

  chooseGroup(group: string | undefined): void {
    this.draft.update((current) => current.withGroup(group));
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

  private async loadGroups(): Promise<void> {
    const result = await this.ledger.groups();
    if (result.isOk) this.places.set(result.data.map((group) => group.name));
  }
}
