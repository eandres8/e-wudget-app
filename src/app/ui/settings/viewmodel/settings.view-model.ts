import { Injectable, computed, inject, signal } from '@angular/core';
import { tagIcons, serviceIcons } from '@src/app/core/constants/catalog-icons.ts';
import type { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import type { Tag } from '@src/app/core/entities/tag.ts';
import type { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { DatabaseInfoService } from '@src/app/core/services/database-info.service.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import type { PasswordMode } from '@src/app/shared/organisms/password-panel/password-panel.ts';
import type { CatalogItem } from '@src/app/shared/organisms/catalog-list/catalog-list.ts';

export type CatalogSectionId = 'tags' | 'services';
export type SettingsSectionId = CatalogSectionId | 'database';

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

const SECTION_ICONS: Record<string, string> = { tags: 'sell', services: 'electric_bolt' };
const SERVICE_CREATED = 'Registra su primer pago y te avisaremos el próximo mes';
const MIN_PASSWORD_LENGTH = 6;

export const SECTIONS: readonly CatalogSection[] = [
  {
    id: 'tags',
    label: 'Etiquetas',
    createTitle: 'Crear nueva etiqueta',
    editTitle: 'Editar etiqueta',
    nameLabel: 'Nombre de la etiqueta',
    placeholder: 'Ej. Ahorro, Mascotas, Viajes...',
    listTitle: 'Etiquetas registradas',
    emptyMessage: 'Aún no tienes etiquetas propias',
    icons: tagIcons,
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
  private readonly databaseInfoService = inject(DatabaseInfoService);
  private readonly databaseReset = inject(DatabaseResetService);

  readonly sections = SECTIONS;
  readonly toggleOptions = [
    ...SECTIONS.map(({ id, label }) => ({ value: id, label, icon: SECTION_ICONS[id] })),
    { value: 'database', label: 'Datos', icon: 'database' },
  ];

  readonly sectionId = signal<SettingsSectionId>('tags');
  readonly tags = signal<readonly Tag[]>([]);
  readonly services = signal<readonly MonthlyService[]>([]);

  readonly name = signal('');
  readonly icon = signal(SECTIONS[0].icons[0]);
  readonly editingId = signal<string | undefined>(undefined);
  readonly pendingRemoval = signal<CatalogItem | undefined>(undefined);
  readonly busy = signal(false);
  readonly error = signal('');
  /** What follows after creating a service; empty otherwise. */
  readonly notice = signal('');

  readonly databaseInfo = signal<DatabaseInfo | undefined>(undefined);
  readonly databaseError = signal('');
  /** The password is a mock for now: it lives in memory only and protects nothing. */
  readonly passwordEnabled = signal(false);
  readonly passwordMode = signal<PasswordMode | undefined>(undefined);
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly passwordError = signal('');
  readonly databaseRemovalPending = signal(false);
  readonly databaseRemovalBusy = signal(false);
  readonly databaseRemovalError = signal('');

  readonly section = computed(() => SECTIONS.find((s) => s.id === this.sectionId()) ?? SECTIONS[0]);
  readonly items = computed<readonly CatalogItem[]>(() =>
    this.sectionId() === 'tags'
      ? this.tags().map((t) => ({
          id: t.id,
          icon: t.icon,
          title: t.name,
          subtitle: t.description,
          locked: t.isSystem,
        }))
      : this.services().map((s) => ({ id: s.id, icon: s.icon, title: s.name })),
  );
  readonly formTitle = computed(() =>
    this.editingId() ? this.section().editTitle : this.section().createTitle,
  );

  constructor() {
    void this.load();
  }

  select(id: string): void {
    this.sectionId.set(id === 'services' || id === 'database' ? id : 'tags');
    this.resetForm();
    if (id === 'database') void this.loadDatabaseInfo();
  }

  startPassword(mode: PasswordMode): void {
    this.passwordMode.set(mode);
    this.resetPasswordForm();
  }

  /** Mock: the form is validated (current password given, new one long enough); nothing is stored or encrypted. */
  submitPassword(): void {
    const mode = this.passwordMode();
    if (!mode) return;
    if (mode !== 'add' && this.currentPassword().trim() === '') {
      this.passwordError.set('Ingresa tu contraseña actual');
      return;
    }
    if (mode !== 'remove' && this.newPassword().trim().length < MIN_PASSWORD_LENGTH) {
      this.passwordError.set(`Ingresa una contraseña de al menos ${MIN_PASSWORD_LENGTH} caracteres`);
      return;
    }
    this.passwordEnabled.set(mode !== 'remove');
    this.cancelPassword();
  }

  cancelPassword(): void {
    this.passwordMode.set(undefined);
    this.resetPasswordForm();
  }

  askToDeleteDatabase(): void {
    this.databaseRemovalPending.set(true);
  }

  /**
   * Deletes the database file and starts a new one. When it works, the startup shows the initial
   * setup and this screen goes away. When it fails the confirmation stays open with the error.
   */
  async confirmDatabaseDeletion(): Promise<void> {
    if (this.databaseRemovalBusy()) return;
    this.databaseRemovalBusy.set(true);
    this.databaseRemovalError.set('');

    const reset = await this.databaseReset.reset();

    this.databaseRemovalBusy.set(false);
    if (reset.isOk) this.databaseRemovalPending.set(false);
    else this.databaseRemovalError.set('No se pudo eliminar la base de datos. Intenta de nuevo.');
  }

  dismissDatabaseDeletion(): void {
    this.databaseRemovalPending.set(false);
    this.databaseRemovalError.set('');
  }

  startEdit(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    if (!item || item.locked) return;
    this.editingId.set(id);
    this.name.set(item.title);
    this.icon.set(item.icon);
    this.error.set('');
    this.notice.set('');
  }

  cancelEdit(): void {
    this.resetForm();
  }

  /** Creates the item in the form, or saves the changes to the one being edited. */
  async save(): Promise<void> {
    this.notice.set('');
    this.busy.set(true);
    const draft = { id: this.editingId(), name: this.name(), icon: this.icon() };
    const saved =
      this.sectionId() === 'tags'
        ? await this.catalog.saveTag(draft)
        : await this.catalog.saveService(draft);
    this.busy.set(false);

    if (!saved.isOk) {
      this.error.set(saved.error.message);
      return;
    }
    this.resetForm();
    if (this.sectionId() === 'services' && !draft.id) this.notice.set(SERVICE_CREATED);
    await this.load();
  }

  askToRemove(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    this.pendingRemoval.set(item?.locked ? undefined : item);
  }

  dismissRemoval(): void {
    this.pendingRemoval.set(undefined);
  }

  async confirmRemoval(): Promise<void> {
    const item = this.pendingRemoval();
    if (!item) return;

    const removed =
      this.sectionId() === 'tags'
        ? await this.catalog.removeTag(item.id)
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
    this.notice.set('');
    this.editingId.set(undefined);
    this.name.set('');
    this.icon.set(this.section().icons[0]);
    this.error.set('');
  }

  private resetPasswordForm(): void {
    this.currentPassword.set('');
    this.newPassword.set('');
    this.passwordError.set('');
  }

  private async loadDatabaseInfo(): Promise<void> {
    const info = await this.databaseInfoService.info();
    if (info.isOk) {
      this.databaseInfo.set(info.data);
      this.databaseError.set('');
    } else {
      this.databaseError.set('No se pudo leer la base de datos.');
    }
  }

  private async load(): Promise<void> {
    const [tags, services] = await Promise.all([this.catalog.tags(), this.catalog.services()]);
    if (tags.isOk) this.tags.set(tags.data);
    if (services.isOk) this.services.set(services.data);
    if (!tags.isOk || !services.isOk) this.error.set('No se pudieron cargar las opciones.');
  }
}
