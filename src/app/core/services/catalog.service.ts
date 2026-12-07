import { Injectable, inject } from '@angular/core';

import { RESERVED_GROUP_MESSAGE, isReservedGroupName } from '@src/app/core/constants/loan-payment.ts';
import { Group } from '@src/app/core/entities/group.ts';
import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';
import { uniqueId } from '@src/app/core/utils/unique-id.ts';

/** What the catalog form collects. Without an `id` it is a new item; with one, an edit. */
export interface CatalogDraft {
  id?: string;
  name: string;
  icon: string;
}

/** The catalogs the user manages: groups and monthly services. Answers with a `Result`. */
@Injectable()
export class CatalogService {
  private readonly groupsRepository = inject(GroupRepository);
  private readonly servicesRepository = inject(ServiceRepository);

  groups(): Promise<Result<readonly Group[]>> {
    return this.groupsRepository.all();
  }

  services(): Promise<Result<readonly MonthlyService[]>> {
    return this.servicesRepository.all();
  }

  async saveGroup(draft: CatalogDraft): Promise<Result<Group>> {
    const all = await this.groupsRepository.all();
    if (!all.isOk) return all;
    if (isNameTaken(all.data, draft)) {
      return Result.fail(new Error('Ya existe un grupo con ese nombre'));
    }

    const current = draft.id ? all.data.find((group) => group.id === draft.id) : undefined;
    if (draft.id && !current) return Result.fail(new Error('El grupo ya no existe'));

    // A group already called that way (from before the name was reserved) may keep it.
    if (isReservedGroupName(draft.name) && current?.name !== draft.name.trim()) {
      return Result.fail(new Error(RESERVED_GROUP_MESSAGE));
    }

    const group = Group.create(
      current?.id ?? uniqueId(draft.name, all.data),
      draft.name,
      current?.description ?? 'Grupo personalizado',
      draft.icon,
    );
    if (!group.isOk) return group;

    const saved = current
      ? await this.groupsRepository.update(group.data)
      : await this.groupsRepository.add(group.data);
    return saved.isOk ? group : saved;
  }

  /** The last group cannot go: a movement always belongs to one. */
  async removeGroup(id: string): Promise<Result<void>> {
    const all = await this.groupsRepository.all();
    if (!all.isOk) return all;
    if (all.data.length <= 1) return Result.fail(new Error('Debes conservar al menos un grupo'));
    return this.groupsRepository.remove(id);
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
    return saved.isOk ? service : saved;
  }

  removeService(id: string): Promise<Result<void>> {
    return this.servicesRepository.remove(id);
  }
}

/** Another item (not the one being edited) already goes by that name, ignoring case. */
const isNameTaken = (items: readonly { id: string; name: string }[], draft: CatalogDraft): boolean =>
  items.some(
    (item) => item.id !== draft.id && item.name.toLowerCase() === draft.name.trim().toLowerCase(),
  );
