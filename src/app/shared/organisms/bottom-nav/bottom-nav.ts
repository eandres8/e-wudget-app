import { Component, input, output } from '@angular/core';
import { Pressable, SafeAreaView, Text, View } from '@ng-native/components';
import type { NavItem } from '@src/app/core/constants/nav-items.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * BottomNav - the fixed bar at the foot of the screen, one tab per destination.
 * The active tab is a filled circle; the rest are bare icons.
 *
 * @level Organism
 * @composition Icon
 * @example <bottom-nav [items]="items" activePath="/inicio" (select)="go($event)" />
 */
@Component({
  selector: 'bottom-nav',
  imports: [Icon, Pressable, SafeAreaView, Text, View],
  templateUrl: './bottom-nav.html',
})
export class BottomNav {
  readonly items = input.required<readonly NavItem[]>();
  readonly activePath = input.required<string>();
  readonly select = output<string>();
}
