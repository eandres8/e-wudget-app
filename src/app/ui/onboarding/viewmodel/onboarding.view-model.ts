import { Injectable, computed, inject, signal, type WritableSignal } from '@angular/core';
import {
  customGroup,
  customService,
  groupPresets,
  servicePresets,
  unselectedServiceIds,
} from '@src/app/core/constants/setup-presets.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Group } from '@src/app/core/entities/group.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';

export const SETUP_STEPS = 2;

/** The state and actions of the initial setup. The view only binds to it. */
@Injectable()
export class OnboardingViewModel {
  private readonly setup = inject(SetupService);

  readonly step = signal(1);
  readonly groups = signal<readonly Group[]>(groupPresets);
  readonly services = signal<readonly MonthlyService[]>(servicePresets);
  readonly selectedGroupIds = signal<ReadonlySet<string>>(new Set(groupPresets.map((p) => p.id)));
  readonly selectedServiceIds = signal<ReadonlySet<string>>(
    new Set(servicePresets.map((s) => s.id).filter((id) => !unselectedServiceIds.includes(id))),
  );
  readonly submitting = signal(false);
  readonly error = signal('');

  readonly total = SETUP_STEPS;
  readonly primaryLabel = computed(() =>
    this.step() < SETUP_STEPS ? 'Continuar a Servicios' : 'Comenzar a Usar FinanzApp',
  );
  readonly backLabel = computed(() => (this.step() > 1 ? 'Volver a Grupos' : ''));

  /** Runs after the setup is stored. Set by the page. */
  onCompleted: () => void = () => undefined;

  toggleGroup(id: string): void {
    this.selectedGroupIds.update((ids) => toggled(ids, id));
  }

  toggleService(id: string): void {
    this.selectedServiceIds.update((ids) => toggled(ids, id));
  }

  addGroup(name: string): void {
    this.addTo(this.groups, this.selectedGroupIds, name, customGroup);
  }

  addService(name: string): void {
    this.addTo(this.services, this.selectedServiceIds, name, customService);
  }

  back(): void {
    this.error.set('');
    this.step.set(1);
  }

  /** Moves to the services, or, on the last step, stores the setup. */
  async next(): Promise<void> {
    if (this.step() < SETUP_STEPS) {
      if (this.selectedGroupIds().size === 0) {
        this.error.set('Elige al menos un grupo');
        return;
      }
      this.error.set('');
      this.step.set(SETUP_STEPS);
      return;
    }
    await this.finish();
  }

  private async finish(): Promise<void> {
    const setup = InitialSetup.create(
      this.groups().filter((group) => this.selectedGroupIds().has(group.id)),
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

/** `custom-finca`, then `custom-finca-2` when that id is taken. */
const uniqueId = (name: string, taken: readonly { id: string }[]): string => {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const base = `custom-${slug || 'item'}`;
  const ids = new Set(taken.map((item) => item.id));
  let id = base;
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
  return id;
};
