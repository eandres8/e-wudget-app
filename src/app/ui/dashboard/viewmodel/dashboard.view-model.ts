import { Injectable, computed, inject, signal } from '@angular/core';
import { BalanceSummary } from '@src/app/core/entities/balance-summary.ts';
import { Movement } from '@src/app/core/entities/movement.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { now } from '@src/app/core/utils/calendar.ts';
import type { MovementRow } from '@src/app/shared/organisms/recent-movements/recent-movements.ts';
import { RegisterMovementViewModel } from '@src/app/ui/dashboard/viewmodel/register-movement.view-model.ts';

const HIDDEN = '••••••';
const RECENT_LIMIT = 5;

/** What the dashboard shows and does. The page only binds to it. */
@Injectable()
export class DashboardViewModel {
  private readonly ledger = inject(LedgerService);
  private readonly profileService = inject(ProfileService);

  readonly registration = inject(RegisterMovementViewModel);

  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly balanceHidden = signal(false);

  private readonly profile = signal<UserProfile | undefined>(undefined);
  private readonly balance = signal<BalanceSummary | undefined>(undefined);
  private readonly movements = signal<readonly Movement[]>([]);

  readonly userName = computed(() => this.profile()?.fullName ?? '');
  readonly total = computed(() => this.reveal(this.balance()?.total.format()));
  readonly income = computed(() =>
    this.reveal(this.balance()?.monthlyIncome.format({ signed: true })),
  );
  readonly expense = computed(() => this.reveal(this.balance()?.monthlyExpense.negate().format()));
  readonly rows = computed<MovementRow[]>(() => {
    const current = now();
    return this.movements().map((movement) => ({
      id: movement.id,
      concept: movement.concept,
      icon: movement.icon,
      income: movement.isIncome,
      group: movement.group,
      when: movement.describeWhen(current),
      amount: movement.signedAmount.format({ signed: true }),
      detail: movement.detail,
    }));
  });

  constructor() {
    void this.load();
  }

  toggleBalanceVisibility(): void {
    this.balanceHidden.update((hidden) => !hidden);
  }

  /** Registers the movement from the sheet and refreshes the balance and the list. */
  async registerMovement(): Promise<void> {
    if (await this.registration.submit()) await this.load();
  }

  private async load(): Promise<void> {
    const [profile, balance, movements] = await Promise.all([
      this.profileService.currentProfile(),
      this.ledger.balance(),
      this.ledger.recentMovements(RECENT_LIMIT),
    ]);
    if (profile.isOk) this.profile.set(profile.data);
    if (balance.isOk) this.balance.set(balance.data);
    if (movements.isOk) this.movements.set(movements.data);
    this.status.set(balance.isOk && movements.isOk ? 'ready' : 'error');
  }

  private reveal(text: string | undefined): string {
    return this.balanceHidden() ? HIDDEN : (text ?? '');
  }
}
