import { Injectable, computed, inject, signal } from '@angular/core';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import type { MovementKind } from '@src/app/core/entities/movement.ts';
import { MAX_MOVEMENT_TAGS } from '@src/app/core/constants/system-tags.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import type { ChoiceOption } from '@src/app/shared/molecules/choice-tile/choice-tile.ts';
import type { ToggleOption } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';

/** The state and actions of the "Nuevo movimiento" sheet. The form only binds to it. */
@Injectable()
export class RegisterMovementViewModel {
  private readonly ledger = inject(LedgerService);

  readonly visible = signal(false);
  readonly submitting = signal(false);
  readonly error = signal('');

  readonly kindValue = signal('expense');
  readonly categoryId = signal<string | undefined>(undefined);
  /** The ids of the tags marked, in the order they were marked. None is fine. */
  readonly tagIds = signal<readonly string[]>([]);
  readonly maxTags = MAX_MOVEMENT_TAGS;
  readonly concept = signal('');
  readonly amount = signal('');

  readonly kindOptions: readonly ToggleOption[] = [
    { value: 'expense', label: 'Egreso / Gasto', icon: 'arrow_outward', tone: 'danger' },
    { value: 'income', label: 'Ingreso', icon: 'arrow_downward', tone: 'success' },
  ];

  private readonly kind = computed<MovementKind>(() =>
    this.kindValue() === 'income' ? 'income' : 'expense',
  );
  private readonly tags = signal<readonly Tag[]>([]);

  readonly eyebrow = 'Movimiento financiero';
  readonly title = 'Nuevo Movimiento';
  readonly categoryOptions = computed<ChoiceOption[]>(() =>
    categoriesOf(this.kind()).map(({ id, label, icon }) => ({ id, label, icon })),
  );
  /** The user's tags only: the system's are assigned by the app, never by hand. */
  readonly tagOptions = computed<ChoiceOption[]>(() =>
    this.tags()
      .filter((tag) => !tag.isSystem)
      .map(({ id, name, description, icon }) => ({ id, label: name, caption: description, icon })),
  );

  constructor() {
    void this.loadTags();
  }

  open(): void {
    void this.loadTags();
    this.error.set('');
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  /** Registers the movement; true when it was recorded and the sheet closed. */
  async submit(): Promise<boolean> {
    this.submitting.set(true);
    this.error.set('');
    const result = await this.ledger.registerMovement({
      kind: this.kind(),
      concept: this.concept(),
      amount: this.amount(),
      category: categoriesOf(this.kind()).find((category) => category.id === this.categoryId()),
      tags: this.tagIds().flatMap((id) => this.tags().find((tag) => tag.id === id) ?? []),
    });
    this.submitting.set(false);

    if (!result.isOk) {
      this.error.set(result.error.message || 'No se pudo registrar');
      return false;
    }
    this.reset();
    this.visible.set(false);
    return true;
  }

  private reset(): void {
    this.categoryId.set(undefined);
    this.tagIds.set([]);
    this.concept.set('');
    this.amount.set('');
  }

  /** Reads the catalog again, so a tag made in Ajustes shows up, and drops marks of tags that are gone. */
  private async loadTags(): Promise<void> {
    const result = await this.ledger.tags();
    if (!result.isOk) return;
    this.tags.set(result.data);
    const known = new Set(result.data.map((tag) => tag.id));
    this.tagIds.update((current) => current.filter((id) => known.has(id)));
  }
}
