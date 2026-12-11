import { Injectable, computed, inject, signal, type WritableSignal } from '@angular/core';
import { RESERVED_GROUP_MESSAGE, isReservedGroupName } from '@src/app/core/constants/loan-payment.ts';
import {
  customGroup,
  customService,
  groupPresets,
  servicePresets,
  unselectedServiceIds,
} from '@src/app/core/constants/setup-presets.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import type { Group } from '@src/app/core/entities/group.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { uniqueId } from '@src/app/core/utils/unique-id.ts';

export const SETUP_STEPS = 3;

const PRIMARY_LABELS = ['Continuar a Grupos', 'Continuar a Servicios', 'Comenzar a Usar E-Wudget'];
const BACK_LABELS = ['', 'Volver a Bienvenida', 'Volver a Grupos'];

/** The state and actions of the initial setup. The view only binds to it. */
@Injectable()
export class OnboardingViewModel {
  private readonly setup = inject(SetupService);

  readonly step = signal(1);
  readonly userName = signal('');
  readonly databaseAlias = signal('');
  readonly groups = signal<readonly Group[]>(groupPresets);
  readonly services = signal<readonly MonthlyService[]>(servicePresets);
  readonly selectedGroupIds = signal<ReadonlySet<string>>(new Set(groupPresets.map((p) => p.id)));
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

  toggleGroup(id: string): void {
    this.selectedGroupIds.update((ids) => toggled(ids, id));
  }

  toggleService(id: string): void {
    this.selectedServiceIds.update((ids) => toggled(ids, id));
  }

  addGroup(name: string): void {
    if (isReservedGroupName(name)) {
      this.error.set(RESERVED_GROUP_MESSAGE);
      return;
    }
    this.error.set('');
    this.addTo(this.groups, this.selectedGroupIds, name, customGroup);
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
    const problem = this.step() === 1 ? this.welcomeProblem() : this.groupsProblem();
    this.error.set(problem);
    if (!problem) this.step.update((step) => step + 1);
  }

  private welcomeProblem(): string {
    const profile = UserProfile.create(this.userName());
    if (!profile.isOk) return profile.error.message;
    const alias = DatabaseAlias.create(this.databaseAlias());
    return alias.isOk ? '' : alias.error.message;
  }

  private groupsProblem(): string {
    return this.selectedGroupIds().size === 0 ? 'Elige al menos un grupo' : '';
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
