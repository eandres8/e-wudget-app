import { Injectable, computed, inject, signal } from '@angular/core';
import { groupIcons, serviceIcons } from '@src/app/core/constants/catalog-icons.ts';
import type { Group } from '@src/app/core/entities/group.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import type { CatalogItem } from '@src/app/shared/organisms/catalog-list/catalog-list.ts';

export type CatalogSectionId = 'groups' | 'services';

/** How a section of the settings reads on screen. A new catalog adds one entry here. */
export interface CatalogSection {
  id: CatalogSectionId;
  label: string;
  createTitle: string;
  editTitle: string;
  nameLabel: string;
  placeholder: string;
  listTitle: string;
  emptyMessage: string;
  icons: readonly string[];
}

export const SECTIONS: readonly CatalogSection[] = [
  {
    id: 'groups',
    label: 'Grupos',
    createTitle: 'Crear nuevo grupo',
    editTitle: 'Editar grupo',
    nameLabel: 'Nombre del grupo',
    placeholder: 'Ej. Finca Campestre, Oficina 401...',
    listTitle: 'Grupos registrados',
    emptyMessage: 'Aún no tienes grupos',
    icons: groupIcons,
  },
  {
    id: 'services',
    label: 'Servicios',
    createTitle: 'Crear nuevo servicio',
    editTitle: 'Editar servicio',
    nameLabel: 'Nombre del servicio',
    placeholder: 'Ej. Telefonía móvil, Streaming...',
    listTitle: 'Servicios disponibles',
    emptyMessage: 'Aún no tienes servicios',
    icons: serviceIcons,
  },
];

/** The state and actions of the settings: a CRUD over each catalog. The view only binds to it. */
@Injectable()
export class SettingsViewModel {
  private readonly catalog = inject(CatalogService);

  readonly sections = SECTIONS;
  readonly toggleOptions = SECTIONS.map(({ id, label }) => ({ value: id, label }));

  readonly sectionId = signal<CatalogSectionId>('groups');
  readonly groups = signal<readonly Group[]>([]);
  readonly services = signal<readonly MonthlyService[]>([]);

  readonly name = signal('');
  readonly icon = signal(SECTIONS[0].icons[0]);
  readonly editingId = signal<string | undefined>(undefined);
  readonly pendingRemoval = signal<CatalogItem | undefined>(undefined);
  readonly busy = signal(false);
  readonly error = signal('');

  readonly section = computed(() => SECTIONS.find((s) => s.id === this.sectionId()) ?? SECTIONS[0]);
  readonly items = computed<readonly CatalogItem[]>(() =>
    this.sectionId() === 'groups'
      ? this.groups().map((g) => ({ id: g.id, icon: g.icon, title: g.name, subtitle: g.description }))
      : this.services().map((s) => ({ id: s.id, icon: s.icon, title: s.name })),
  );
  readonly formTitle = computed(() =>
    this.editingId() ? this.section().editTitle : this.section().createTitle,
  );

  constructor() {
    void this.load();
  }

  select(id: string): void {
    this.sectionId.set(id === 'services' ? 'services' : 'groups');
    this.resetForm();
  }

  startEdit(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    if (!item) return;
    this.editingId.set(id);
    this.name.set(item.title);
    this.icon.set(item.icon);
    this.error.set('');
  }

  cancelEdit(): void {
    this.resetForm();
  }

  /** Creates the item in the form, or saves the changes to the one being edited. */
  async save(): Promise<void> {
    this.busy.set(true);
    const draft = { id: this.editingId(), name: this.name(), icon: this.icon() };
    const saved =
      this.sectionId() === 'groups'
        ? await this.catalog.saveGroup(draft)
        : await this.catalog.saveService(draft);
    this.busy.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return;
    }
    this.resetForm();
    await this.load();
  }

  askToRemove(id: string): void {
    this.pendingRemoval.set(this.items().find((item) => item.id === id));
  }

  dismissRemoval(): void {
    this.pendingRemoval.set(undefined);
  }

  async confirmRemoval(): Promise<void> {
    const item = this.pendingRemoval();
    if (!item) return;

    const removed =
      this.sectionId() === 'groups'
        ? await this.catalog.removeGroup(item.id)
        : await this.catalog.removeService(item.id);
    this.pendingRemoval.set(undefined);

    if (!removed.isOk) {
      this.error.set(removed.error.message);
      return;
    }
    if (this.editingId() === item.id) this.resetForm();
    await this.load();
  }

  private resetForm(): void {
    this.editingId.set(undefined);
    this.name.set('');
    this.icon.set(this.section().icons[0]);
    this.error.set('');
  }

  private async load(): Promise<void> {
    const [groups, services] = await Promise.all([this.catalog.groups(), this.catalog.services()]);
    if (groups.isOk) this.groups.set(groups.data);
    if (services.isOk) this.services.set(services.data);
    if (!groups.isOk || !services.isOk) this.error.set('No se pudieron cargar las opciones.');
  }
}
