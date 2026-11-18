export interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

/** The destinations of the bottom bar, in the order they are drawn. */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/inicio', label: 'Inicio', icon: 'home' },
  { path: '/ajustes', label: 'Ajustes', icon: 'settings' },
];
