import { Injectable, computed, inject, signal } from '@angular/core';
import { categoriesOf } from '@src/app/core/constants/movement-categories.ts';
import type { MovementKind } from '@src/app/core/entities/movement.ts';
import type { Place } from '@src/app/core/entities/place.ts';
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
  readonly placeId = signal<string | undefined>(undefined);
  readonly concept = signal('');
  readonly amount = signal('');
  readonly detail = signal('');

  readonly kindOptions: readonly ToggleOption[] = [
    { value: 'expense', label: 'Egreso' },
    { value: 'income', label: 'Ingreso' },
  ];

  private readonly kind = computed<MovementKind>(() =>
    this.kindValue() === 'income' ? 'income' : 'expense',
  );
  private readonly places = signal<readonly Place[]>([]);

  readonly title = computed(() => (this.kind() === 'income' ? 'Nuevo ingreso' : 'Nuevo egreso'));
  readonly categoryOptions = computed<ChoiceOption[]>(() =>
    categoriesOf(this.kind()).map(({ id, label, icon }) => ({ id, label, icon })),
  );
  readonly placeOptions = computed<ChoiceOption[]>(() =>
    this.places().map(({ id, name, description, icon }) => ({
      id,
      label: name,
      caption: description,
      icon,
    })),
  );

  constructor() {
    void this.loadPlaces();
  }

  open(): void {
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
      place: this.places().find((place) => place.id === this.placeId()),
      detail: this.detail(),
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
    this.concept.set('');
    this.amount.set('');
    this.detail.set('');
  }

  private async loadPlaces(): Promise<void> {
    const result = await this.ledger.places();
    if (!result.isOk) return;
    this.places.set(result.data);
    this.placeId.update((current) => current ?? result.data[0]?.id);
  }
}
