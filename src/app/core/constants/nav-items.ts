export interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

/** The destinations of the bottom bar, in the order they are drawn. */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/inicio', label: 'Inicio', icon: 'home' },
  { path: '/prestamos', label: 'Préstamos', icon: 'account_balance' },
  { path: '/tarjetas', label: 'Tarjetas', icon: 'credit_card' },
  { path: '/ajustes', label: 'Ajustes', icon: 'settings' },
];
