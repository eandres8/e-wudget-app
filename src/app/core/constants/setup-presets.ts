import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { Tag } from '@src/app/core/entities/tag.ts';

/** Tags offered, all pre-selected, on the tags step of the initial setup. */
export const tagPresets: readonly Tag[] = [
  new Tag('familia', 'Familia', 'Gastos e ingresos de la familia', 'family_restroom'),
  new Tag('comida', 'Comida', 'Mercado y restaurantes', 'store'),
  new Tag('casa', 'Casa', 'Gastos del hogar', 'home'),
];

/** Services offered on the second step. `Edificio` is the only one not pre-selected. */
export const servicePresets: readonly MonthlyService[] = [
  new MonthlyService('agua', 'Agua', 'water_drop'),
  new MonthlyService('luz', 'Luz / Energía', 'bolt'),
  new MonthlyService('gas', 'Gas Natural', 'local_fire_department'),
  new MonthlyService('internet', 'Internet', 'wifi'),
  new MonthlyService('arriendo', 'Arriendo', 'home_work'),
  new MonthlyService('administracion', 'Edificio', 'domain'),
];

export const unselectedServiceIds: readonly string[] = ['administracion'];

/** What a tag or service the user typed in gets, since they only give a name. */
export const customTag = (id: string, name: string): Tag =>
  new Tag(id, name, 'Etiqueta personalizada', 'label');

export const customService = (id: string, name: string): MonthlyService =>
  new MonthlyService(id, name, 'star');
