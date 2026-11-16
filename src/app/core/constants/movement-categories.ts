import { MovementCategory } from '@src/app/core/entities/movement-category.ts';
import type { MovementKind } from '@src/app/core/entities/movement.ts';

export const movementCategories: readonly MovementCategory[] = [
  new MovementCategory('salary', 'Salario', 'payments', 'income'),
  new MovementCategory('freelance', 'Freelance', 'work', 'income'),
  new MovementCategory('rent-income', 'Arriendo', 'key', 'income'),
  new MovementCategory('investments', 'Inversión', 'trending_up', 'income'),
  new MovementCategory('other-income', 'Otros', 'add_circle', 'income'),
  new MovementCategory('housing', 'Vivienda', 'home_work', 'expense'),
  new MovementCategory('utilities', 'Servicios', 'bolt', 'expense'),
  new MovementCategory('groceries', 'Mercado', 'shopping_cart', 'expense'),
  new MovementCategory('transport', 'Transporte', 'directions_car', 'expense'),
  new MovementCategory('other-expense', 'Otros', 'more_horiz', 'expense'),
];

export function categoriesOf(kind: MovementKind): readonly MovementCategory[] {
  return movementCategories.filter((category) => category.kind === kind);
}
