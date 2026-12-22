import { Injectable, computed, inject, signal, type WritableSignal } from '@angular/core';
import { RESERVED_TAG_MESSAGE, isReservedTagName, systemTags } from '@src/app/core/constants/system-tags.ts';
import {
  customService,
  customTag,
  servicePresets,
  tagPresets,
  unselectedServiceIds,
} from '@src/app/core/constants/setup-presets.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { uniqueId } from '@src/app/core/utils/unique-id.ts';

export const SETUP_STEPS = 3;

const PRIMARY_LABELS = ['Continuar a Etiquetas', 'Continuar a Servicios', 'Comenzar a Usar E-Wudget'];
const BACK_LABELS = ['', 'Volver a Bienvenida', 'Volver a Etiquetas'];

/** The state and actions of the initial setup. The view only binds to it. */
@Injectable()
export class OnboardingViewModel {
  private readonly setup = inject(SetupService);

  readonly step = signal(1);
  readonly userName = signal('');
  readonly databaseAlias = signal('');
  readonly tags = signal<readonly Tag[]>(tagPresets);
  /** The system's tags: shown on the tags step for information, never chosen. */
  readonly systemTags = systemTags;
  readonly services = signal<readonly MonthlyService[]>(servicePresets);
  readonly selectedTagIds = signal<ReadonlySet<string>>(new Set(tagPresets.map((p) => p.id)));
  readonly selectedServiceIds = signal<ReadonlySet<string>>(
    new Set(servicePresets.map((s) => s.id).filter((id) => !unselectedServiceIds.includes(id))),
  );
  readonly submitting = signal(false);
  readonly error = signal('');

  readonly total = SETUP_STEPS;
  readonly primaryLabel = computed(() => PRIMARY_LABELS[this.step() - 1]);
  readonly backLabel = computed(() => BACK_LABELS[this.step() - 1]);

  /** Runs after the setup is stored. Set by the page. */
  onCompleted: () => void = () => undefined;

  toggleTag(id: string): void {
    this.selectedTagIds.update((ids) => toggled(ids, id));
  }

  toggleService(id: string): void {
    this.selectedServiceIds.update((ids) => toggled(ids, id));
  }

  addTag(name: string): void {
    if (isReservedTagName(name)) {
      this.error.set(RESERVED_TAG_MESSAGE);
      return;
    }
    this.error.set('');
    this.addTo(this.tags, this.selectedTagIds, name, customTag);
  }

  addService(name: string): void {
    this.addTo(this.services, this.selectedServiceIds, name, customService);
  }

  back(): void {
    this.error.set('');
    this.step.update((step) => Math.max(1, step - 1));
  }

  /** Moves one step on after validating the current one, or, on the last step, stores the setup. */
  async next(): Promise<void> {
    if (this.step() === SETUP_STEPS) {
      await this.finish();
      return;
    }
    // The tags step has nothing to validate: none is a valid choice.
    const problem = this.step() === 1 ? this.welcomeProblem() : '';
    this.error.set(problem);
    if (!problem) this.step.update((step) => step + 1);
  }

  private welcomeProblem(): string {
    const profile = UserProfile.create(this.userName());
    if (!profile.isOk) return profile.error.message;
    const alias = DatabaseAlias.create(this.databaseAlias());
    return alias.isOk ? '' : alias.error.message;
  }

  private async finish(): Promise<void> {
    const profile = UserProfile.create(this.userName());
    const alias = DatabaseAlias.create(this.databaseAlias());
    if (!profile.isOk || !alias.isOk) {
      this.error.set(this.welcomeProblem());
      return;
    }
    const setup = InitialSetup.create(
      profile.data,
      alias.data,
      this.tags().filter((tag) => this.selectedTagIds().has(tag.id)),
      this.services().filter((service) => this.selectedServiceIds().has(service.id)),
    );
    if (!setup.isOk) {
      this.error.set(setup.error.message);
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    const result = await this.setup.complete(setup.data);
    this.submitting.set(false);

    if (!result.isOk) {
      this.error.set('No se pudo guardar la configuración. Intenta de nuevo.');
      return;
    }
    this.onCompleted();
  }

  /** Adds a typed item selected, or just selects the one already listed under that name. */
  private addTo<T extends { id: string; name: string }>(
    items: WritableSignal<readonly T[]>,
    selected: WritableSignal<ReadonlySet<string>>,
    typed: string,
    make: (id: string, name: string) => T,
  ): void {
    const name = typed.trim();
    if (!name) return;

    const existing = items().find((item) => item.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      selected.update((ids) => new Set(ids).add(existing.id));
      return;
    }

    const item = make(uniqueId(name, items()), name);
    items.update((list) => [...list, item]);
    selected.update((ids) => new Set(ids).add(item.id));
  }
}

const toggled = (ids: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
};
