import { Injectable, computed, inject, signal } from '@angular/core';
import { BalanceSummary } from '../../core/ledger/domain/balance-summary.ts';
import { Movement } from '../../core/ledger/domain/movement.ts';
import { MovementRepository } from '../../core/ledger/domain/movement.repository.ts';
import { ProfileRepository } from '../../core/profile/domain/profile.repository.ts';
import { UserProfile } from '../../core/profile/domain/user-profile.ts';
import { now } from '../../core/shared/time/calendar.ts';
import type { MovementRow } from '../shared/organisms/recent-movements.ts';
import { RegisterMovementViewModel } from './register-movement.view-model.ts';

const HIDDEN = '••••••';
const RECENT_LIMIT = 5;

/** What the dashboard shows and does. The page only binds to it. */
@Injectable()
export class DashboardViewModel {
  private readonly movementsRepository = inject(MovementRepository);
  private readonly profileRepository = inject(ProfileRepository);

  readonly registration = inject(RegisterMovementViewModel);

  readonly status = signal<'loading' | 'ready'>('loading');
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
      place: movement.place,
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
      this.profileRepository.current(),
      this.movementsRepository.balance(),
      this.movementsRepository.recent(RECENT_LIMIT),
    ]);
    this.profile.set(profile);
    this.balance.set(balance);
    this.movements.set(movements);
    this.status.set('ready');
  }

  private reveal(text: string | undefined): string {
    return this.balanceHidden() ? HIDDEN : (text ?? '');
  }
}
