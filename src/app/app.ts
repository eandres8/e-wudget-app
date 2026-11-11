import { Component, inject, signal } from '@angular/core';
import { Pressable, SafeAreaProvider, SafeAreaView, Text, View } from '@ng-native/components';
import { StatusBar } from '@ng-native/device';

/**
 * Element names are lowercase, and that is load-bearing rather than style: an uppercase name such
 * as <View> matches no component's selector, and the Metro transform fails the build on it.
 */
@Component({
  imports: [Pressable, SafeAreaProvider, SafeAreaView, Text, View],
  selector: 'app-root',
  host: { style: 'flex: 1' },
  template: `
    <safe-area-provider>
      <safe-area-view class="flex-1 bg-background">
        <view class="flex-1 justify-center gap-gutter-md p-page-margin">
          <text class="font-display text-headline-lg text-on-background">Angular, natively</text>
          <text class="font-body text-body-lg text-on-surface-variant">
            Real native views. React is never in the render path.
          </text>

          <pressable
            accessibilityRole="button"
            class="mt-gutter-sm items-center rounded-full bg-primary p-gutter-lg active:scale-[0.98]"
            (press)="count.set(count() + 1)"
          >
            <text class="font-body-semibold text-label-lg text-on-primary">
              Tapped {{ count() }} times
            </text>
          </pressable>
        </view>
      </safe-area-view>
    </safe-area-provider>
  `,
})
export class App {
  protected readonly count = signal(0);

  constructor() {
    // Dark status bar icons in light mode and light ones in dark mode. Unclaimed, Android keeps
    // light icons whatever the scheme.
    inject(StatusBar).set({ style: 'auto' });
  }
}
