import { Component } from '@angular/core';
import { SafeAreaView, ScrollView, View } from '@ng-native/components';

/**
 * DetailTemplate - the skeleton of a pushed page: a safe area with a header that stays put and a
 * scrolling column under it. There is no bottom bar. Content is projected: the `detail-header`
 * goes to the top, everything else scrolls.
 *
 * @level Template
 */
@Component({
  selector: 'detail-template',
  imports: [SafeAreaView, ScrollView, View],
  host: { style: 'flex: 1' },
  template: `
    <safe-area-view [edges]="['top', 'left', 'right', 'bottom']" class="flex-1 bg-background">
      <view class="px-5 pt-gutter-md pb-1">
        <ng-content select="detail-header" />
      </view>
      <scroll-view class="flex-1" contentContainerClass="gap-4 px-5 pb-section pt-3">
        <ng-content />
      </scroll-view>
    </safe-area-view>
  `,
})
export class DetailTemplate {}
