import { Injectable, inject, signal } from '@angular/core';

import { RESERVED_TAG_MESSAGE, isReservedTagName } from '@src/app/core/constants/system-tags.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { uniqueId } from '@src/app/core/utils/unique-id.ts';

/** What the catalog form collects. Without an `id` it is a new item; with one, an edit. */
export interface CatalogDraft {
  id?: string;
  name: string;
  icon: string;
}

/** The catalogs the user manages: tags and monthly services. Answers with a `Result`. */
@Injectable()
export class CatalogService {
  private readonly tagsRepository = inject(TagRepository);
  private readonly servicesRepository = inject(ServiceRepository);

  private readonly writes = signal(0);
  /** Goes up with every successful change: whoever depends on the catalogs reads again. */
  readonly revision = this.writes.asReadonly();

  /** The user's tags and the system's, in the order the repository gives them. */
  tags(): Promise<Result<readonly Tag[]>> {
    return this.tagsRepository.all();
  }

  services(): Promise<Result<readonly MonthlyService[]>> {
    return this.servicesRepository.all();
  }

  async saveTag(draft: CatalogDraft): Promise<Result<Tag>> {
    // Checked before the duplicate rule, so "prestamos" reads as reserved and not as a clash.
    if (isReservedTagName(draft.name)) return Result.fail(new Error(RESERVED_TAG_MESSAGE));

    const all = await this.tagsRepository.all();
    if (!all.isOk) return all;
    if (isNameTaken(all.data, draft)) {
      return Result.fail(new Error('Ya existe una etiqueta con ese nombre'));
    }

    const current = draft.id ? all.data.find((tag) => tag.id === draft.id) : undefined;
    if (draft.id && !current) return Result.fail(new Error('La etiqueta ya no existe'));
    if (current?.isSystem) return Result.fail(new Error('Las etiquetas del sistema no se pueden editar'));

    const tag = Tag.create(
      current?.id ?? uniqueId(draft.name, all.data),
      draft.name,
      current?.description ?? 'Etiqueta personalizada',
      draft.icon,
    );
    if (!tag.isOk) return tag;

    const saved = current
      ? await this.tagsRepository.update(tag.data)
      : await this.tagsRepository.add(tag.data);
    return this.written(saved.isOk ? tag : saved);
  }

  /** Any tag of the user's can go, the last one included: a movement needs none. */
  async removeTag(id: string): Promise<Result<void>> {
    const all = await this.tagsRepository.all();
    if (!all.isOk) return all;
    if (all.data.find((tag) => tag.id === id)?.isSystem) {
      return Result.fail(new Error('Las etiquetas del sistema no se pueden borrar'));
    }
    return this.written(await this.tagsRepository.remove(id));
  }

  async saveService(draft: CatalogDraft): Promise<Result<MonthlyService>> {
    const all = await this.servicesRepository.all();
    if (!all.isOk) return all;
    if (isNameTaken(all.data, draft)) {
      return Result.fail(new Error('Ya existe un servicio con ese nombre'));
    }

    const current = draft.id ? all.data.find((service) => service.id === draft.id) : undefined;
    if (draft.id && !current) return Result.fail(new Error('El servicio ya no existe'));

    const service = MonthlyService.create(
      current?.id ?? uniqueId(draft.name, all.data),
      draft.name,
      draft.icon,
    );
    if (!service.isOk) return service;

    const saved = current
      ? await this.servicesRepository.update(service.data)
      : await this.servicesRepository.add(service.data);
    return this.written(saved.isOk ? service : saved);
  }

  async removeService(id: string): Promise<Result<void>> {
    return this.written(await this.servicesRepository.remove(id));
  }

  /** Counts the change when it was stored, and passes the answer on. */
  private written<T>(result: Result<T>): Result<T> {
    if (result.isOk) this.writes.update((count) => count + 1);
    return result;
  }
}

/** Another item (not the one being edited) already goes by that name, ignoring case. */
const isNameTaken = (items: readonly { id: string; name: string }[], draft: CatalogDraft): boolean =>
  items.some(
    (item) => item.id !== draft.id && item.name.toLowerCase() === draft.name.trim().toLowerCase(),
  );
