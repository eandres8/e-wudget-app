import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { Group } from '@src/app/core/entities/group.ts';

/** Groups offered, all pre-selected, on the first step of the initial setup. */
export const groupPresets: readonly Group[] = [
  new Group('mi-casa', 'Mi Casa', 'Residencia personal o propia', 'home'),
  new Group('casa-familia', 'Casa Familia', 'Casa de padres o familiares', 'family_restroom'),
  new Group('apto-arriendo', 'Apto Arrendado', 'Inmueble en arriendo o inversión', 'apartment'),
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

/** What a group or service the user typed in gets, since they only give a name. */
export const customGroup = (id: string, name: string): Group =>
  new Group(id, name, 'Grupo personalizado', 'location_on');

export const customService = (id: string, name: string): MonthlyService =>
  new MonthlyService(id, name, 'star');
