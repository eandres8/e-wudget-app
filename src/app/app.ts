import { Component, inject } from '@angular/core';
import { SafeAreaProvider, SafeAreaView, Text } from '@ng-native/components';
import { StatusBar } from '@ng-native/device';
import { NativeStackOutlet } from '@ng-native/router';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { NotificationTapViewModel } from '@src/app/ui/notifications/viewmodel/notification-tap.view-model.ts';
import { OnboardingPage } from '@src/app/ui/onboarding/view/onboarding-page/onboarding.page.ts';
import { StartupViewModel } from '@src/app/ui/startup/viewmodel/startup.view-model.ts';

/**
 * Element names are lowercase, and that is load-bearing rather than style: an uppercase name such
 * as <View> matches no component's selector, and the Metro transform fails the build on it.
 */
@Component({
  imports: [Button, NativeStackOutlet, OnboardingPage, SafeAreaProvider, SafeAreaView, Text],
  selector: 'root',
  providers: [StartupViewModel, NotificationTapViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './app.html',
})
export class App {
  protected readonly startup = inject(StartupViewModel);

  constructor() {
    // Nothing binds to it: it only has to be there to hear the presses.
    inject(NotificationTapViewModel);
    // Dark status bar icons in light mode and light ones in dark mode. Unclaimed, Android keeps
    // light icons whatever the scheme.
    inject(StatusBar).set({ style: 'auto' });
  }
}
