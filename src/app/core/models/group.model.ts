import { Group } from '@src/app/core/entities/group.ts';

/** A group as it is stored: plain columns, not yet an entity. */
export interface GroupModel {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export function toGroup(model: GroupModel): Group {
  return new Group(model.id, model.name, model.description, model.icon);
}
