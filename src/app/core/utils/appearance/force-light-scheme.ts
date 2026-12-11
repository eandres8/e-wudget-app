/** The slice of React Native's `Appearance` this needs, so a test can hand in a fake. */
export interface SchemeSetter {
  setColorScheme(scheme: 'light' | 'dark'): void;
}

/**
 * Puts the whole app in the light scheme whatever the system says. Called before `mount`, so the
 * first frame already reads `light` and `watchConditions` never adds the `dark` class: Expo Go
 * applies `userInterfaceStyle` from app.json only after a reload, and a cold start would
 * otherwise follow a dark system.
 */
export function forceLightScheme(appearance: SchemeSetter): void {
  appearance.setColorScheme('light');
}
