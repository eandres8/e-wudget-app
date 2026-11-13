import type { MovementKind } from './movement.ts';

/** Value object: what a movement was for ("Servicios", "Salario"). Belongs to one kind. */
export class MovementCategory {
  constructor(
    readonly id: string,
    readonly label: string,
    /** Material Symbols name that illustrates the category. */
    readonly icon: string,
    readonly kind: MovementKind,
  ) {}

  equals(other: MovementCategory): boolean {
    return this.id === other.id;
  }
}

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
