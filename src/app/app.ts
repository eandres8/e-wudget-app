import { Component, inject } from '@angular/core';
import { SafeAreaProvider } from '@ng-native/components';
import { StatusBar } from '@ng-native/device';
import { DashboardPage } from '@src/app/ui/dashboard/view/dashboard.page.ts';

/**
 * Element names are lowercase, and that is load-bearing rather than style: an uppercase name such
 * as <View> matches no component's selector, and the Metro transform fails the build on it.
 */
@Component({
  imports: [DashboardPage, SafeAreaProvider],
  selector: 'app-root',
  host: { style: 'flex: 1' },
  template: `
    <safe-area-provider>
      <app-dashboard-page />
    </safe-area-provider>
  `,
})
export class App {
  constructor() {
    // Dark status bar icons in light mode and light ones in dark mode. Unclaimed, Android keeps
    // light icons whatever the scheme.
    inject(StatusBar).set({ style: 'auto' });
  }
}
