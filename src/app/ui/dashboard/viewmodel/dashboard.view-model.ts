import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';
import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import type { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import type { Period } from '@src/app/core/entities/period.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import type { MovementRow } from '@src/app/shared/organisms/period-movements/period-movements.ts';
import { DashboardSessionViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard-session.view-model.ts';
import { FiltersViewModel } from '@src/app/ui/dashboard/viewmodel/filters.view-model.ts';
import { RegisterMovementViewModel } from '@src/app/ui/dashboard/viewmodel/register-movement.view-model.ts';

const HIDDEN = '••••••';

/** What the dashboard shows and does. The page only binds to it. */
@Injectable()
export class DashboardViewModel {
  private readonly ledger = inject(LedgerService);
  private readonly profileService = inject(ProfileService);
  private readonly navigation = inject(NativeNavigation);

  readonly session = inject(DashboardSessionViewModel);
  readonly registration = inject(RegisterMovementViewModel);
  readonly filters = inject(FiltersViewModel);

  /** The bell shows its dot. */
  readonly hasUnread = inject(NotificationService).hasUnread;
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly balanceHidden = signal(false);

  private readonly profile = signal<UserProfile | undefined>(undefined);
  private readonly summary = signal<BalanceSummary | undefined>(undefined);
  private readonly movements = signal<readonly Movement[]>([]);

  readonly userName = computed(() => this.profile()?.fullName ?? '');
  readonly periodLabel = computed(() => this.session.period().label);
  readonly monthName = computed(() => this.session.period().monthName);
  readonly net = computed(() => this.reveal(this.summary()?.net.format()));
  readonly income = computed(() => this.reveal(this.summary()?.income.format({ signed: true })));
  readonly expense = computed(() => this.reveal(this.summary()?.expense.negate().format()));
  readonly activeFilters = computed(() => this.session.filter().activeCount);
  readonly rows = computed<MovementRow[]>(() => {
    const current = now();
    return this.movements().map((movement) => ({
      id: movement.id,
      concept: movement.concept,
      icon: movement.icon,
      income: movement.isIncome,
      tags: movement.tags.map((tag) => tag.name),
      when: movement.describeWhen(current),
      amount: movement.signedAmount.format({ signed: true }),
      detail: movement.detail,
    }));
  });

  constructor() {
    void this.loadProfile();
    void this.loadFirstPeriod();
    effect(() => {
      const period = this.session.period();
      const filter = this.session.filter();
      untracked(() => void this.load(period, filter));
    });
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden.update((hidden) => !hidden);
  }

  /** Pushes the notifications over the tabs. */
  openNotifications(): void {
    void this.navigation.push(['/notificaciones']);
  }

  /** Registers the movement from the sheet, goes back to this month and refreshes everything. */
  async registerMovement(): Promise<void> {
    if (!(await this.registration.submit())) return;
    this.session.goToCurrent();
    await this.loadFirstPeriod();
    await this.load(this.session.period(), this.session.filter());
  }

  private async loadProfile(): Promise<void> {
    const profile = await this.profileService.currentProfile();
    if (profile.isOk) this.profile.set(profile.data);
  }

  private async loadFirstPeriod(): Promise<void> {
    const first = await this.ledger.firstPeriod();
    if (first.isOk) this.session.setFirstPeriod(first.data);
  }

  /** Loads the period's movements and totals, dropping the answer if the user has moved on. */
  private async load(period: Period, filter: MovementFilter): Promise<void> {
    const [summary, movements] = await Promise.all([
      this.ledger.summaryOf(period, filter),
      this.ledger.movementsIn(period, filter),
    ]);
    if (!this.isShowing(period, filter)) return;

    if (summary.isOk) this.summary.set(summary.data);
    if (movements.isOk) this.movements.set(movements.data);
    this.status.set(summary.isOk && movements.isOk ? 'ready' : 'error');
  }

  private isShowing(period: Period, filter: MovementFilter): boolean {
    return this.session.period().equals(period) && this.session.filter().equals(filter);
  }

  private reveal(text: string | undefined): string {
    return this.balanceHidden() ? HIDDEN : (text ?? '');
  }
}
