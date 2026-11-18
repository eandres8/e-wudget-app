import { Component } from '@angular/core';
import { SafeAreaView, ScrollView } from '@ng-native/components';

/**
 * DashboardTemplate - the dashboard's skeleton: a safe area with a scrolling column.
 * Content is projected: the header first, then the sections in order.
 *
 * @level Template
 */
@Component({
  selector: 'dashboard-template',
  imports: [SafeAreaView, ScrollView],
  host: { style: 'flex: 1' },
  template: `
    <safe-area-view [edges]="['top', 'left', 'right']" class="flex-1 bg-background">
      <scroll-view class="flex-1" contentContainerClass="gap-5 px-5 pb-section pt-gutter-md">
        <ng-content />
      </scroll-view>
    </safe-area-view>
  `,
})
export class DashboardTemplate {}
