import { Component } from '@angular/core';
import { SafeAreaView, Text } from '@ng-native/components';

/**
 * SettingsPage - the settings screen. A placeholder until its sections are designed.
 */
@Component({
  selector: 'settings-page',
  imports: [SafeAreaView, Text],
  host: { style: 'flex: 1' },
  template: `
    <safe-area-view [edges]="['top', 'left', 'right']" class="flex-1 gap-2 bg-background px-5 pt-gutter-xl">
      <text class="font-display text-headline-lg text-on-surface">Ajustes</text>
    </safe-area-view>
  `,
})
export class SettingsPage {}
