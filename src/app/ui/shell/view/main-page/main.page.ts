import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { View } from '@ng-native/components';
import { NAV_ITEMS } from '@src/app/core/constants/nav-items.ts';
import { BottomNav } from '@src/app/shared/organisms/bottom-nav/bottom-nav.ts';

/**
 * MainPage - the shell of the signed-in app: the routed view above, the bottom bar below.
 */
@Component({
  selector: 'main-page',
  imports: [BottomNav, RouterOutlet, View],
  host: { style: 'flex: 1' },
  template: `
    <view class="flex-1">
      <router-outlet />
    </view>
    <bottom-nav [items]="items" [activePath]="activePath()" (select)="go($event)" />
  `,
})
export class MainPage {
  private readonly router = inject(Router);

  protected readonly items = NAV_ITEMS;
  private readonly url = signal(this.router.url);
  protected readonly activePath = computed(
    () => NAV_ITEMS.find((item) => this.url().startsWith(item.path))?.path ?? NAV_ITEMS[0].path,
  );

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) this.url.set(event.urlAfterRedirects);
    });
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
