import { Component, input, output } from '@angular/core';
import { Modal, Pressable, SafeAreaProvider, ScrollView, Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon.ts';

/**
 * BottomSheet - a panel that slides up from the bottom over a dimmed backdrop.
 * `<modal>` has no detents, so it is a transparent modal with a rounded container anchored below.
 *
 * @level Organism
 * @composition Icon
 * @example <app-bottom-sheet title="Nuevo egreso" [visible]="open()" (closed)="open.set(false)">...</app-bottom-sheet>
 */
@Component({
  selector: 'app-bottom-sheet',
  imports: [Icon, Modal, Pressable, SafeAreaProvider, ScrollView, Text, View],
  template: `
    <modal
      transparent
      animationType="slide"
      [visible]="visible()"
      (requestClose)="closed.emit()"
    >
      @if (visible()) {
        <safe-area-provider style="flex: 1" [reportInsets]="false">
          <view class="flex-1 justify-end bg-black/40">
            <pressable
              accessibilityLabel="Cerrar"
              style="flex: 1"
              (press)="closed.emit()"
            />
            <view class="max-h-[90%] rounded-t-xl bg-background pb-section">
              <view class="items-center pt-2">
                <view class="h-1 w-10 rounded-full bg-outline-variant" />
              </view>
              <view class="flex-row items-center justify-between px-6 py-3">
                <pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancelar y cerrar"
                  class="h-10 w-10 items-center justify-center rounded-full border border-outline bg-surface"
                  (press)="closed.emit()"
                >
                  <app-icon name="close" />
                </pressable>
                <text accessibilityRole="header" class="font-display text-headline-sm text-on-surface">
                  {{ title() }}
                </text>
                <view class="h-10 w-10" />
              </view>
              <scroll-view contentContainerClass="px-5 pb-gutter-lg" keyboardShouldPersistTaps="handled">
                <ng-content />
              </scroll-view>
            </view>
          </view>
        </safe-area-provider>
      }
    </modal>
  `,
})
export class BottomSheet {
  readonly title = input.required<string>();
  readonly visible = input(false);
  readonly closed = output<void>();
}
