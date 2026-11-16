import { UserProfile } from '@src/app/core/entities/user-profile.ts';

/** The profile as it is stored: plain columns, not yet an entity. */
export interface ProfileModel {
  full_name: string;
}

export function toUserProfile(model: ProfileModel): UserProfile {
  return new UserProfile(model.full_name);
}
