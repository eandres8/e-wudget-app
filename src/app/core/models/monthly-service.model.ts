import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';

/** A monthly service as it is stored: plain columns, not yet an entity. */
export interface MonthlyServiceModel {
  id: string;
  name: string;
  icon: string;
}

export function toMonthlyService(model: MonthlyServiceModel): MonthlyService {
  return new MonthlyService(model.id, model.name, model.icon);
}
