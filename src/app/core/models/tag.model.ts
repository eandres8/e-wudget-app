import { Tag } from '@src/app/core/entities/tag.ts';

/** A tag as it is stored: plain columns, not yet an entity. */
export interface TagModel {
  id: string;
  name: string;
  description: string;
  icon: string;
  is_system: number;
}

export function toTag(model: TagModel): Tag {
  return new Tag(model.id, model.name, model.description, model.icon, model.is_system === 1);
}
