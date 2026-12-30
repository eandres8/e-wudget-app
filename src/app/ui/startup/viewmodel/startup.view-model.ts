import { Injectable, effect, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';

import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { NotificationReconciler } from '@src/app/core/services/notification/notification-reconciler.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { SplashService } from '@src/app/core/services/splash/splash.service.ts';

export type StartupState = 'loading' | 'onboarding' | 'ready' | 'error';

/** Decides what follows the splash: the initial setup, until it is done once, then the app. */
@Injectable()
export class StartupViewModel {
  private readonly setup = inject(SetupService);
  private readonly splash = inject(SplashService);
  private readonly router = inject(Router);

  /**
   * `'loading'` at first, then whatever `start` finds. When the database is recreated the
   * generation changes and the state goes back to `'onboarding'`: nothing of the old setup is left.
   */
  readonly state = linkedSignal<number, StartupState>({
    source: inject(DatabaseGeneration).value,
    computation: (_, previous) => (previous ? 'onboarding' : 'loading'),
  });

  constructor() {
    const reconciler = inject(NotificationReconciler);
    // Not before: during the initial setup there is nothing to tell the user about.
    effect(() => {
      if (this.state() === 'ready') reconciler.start();
    });
    void this.start();
  }

  retry(): Promise<void> {
    this.state.set('loading');
    return this.start();
  }

  /** Enters through Inicio: after a reset the stack would otherwise remount on the Ajustes route. */
  async setupCompleted(): Promise<void> {
    await this.router.navigateByUrl('/inicio');
    this.state.set('ready');
  }

  private async start(): Promise<void> {
    const completed = await this.setup.isCompleted();
    if (!completed.isOk) console.error('Startup failed', completed.error);
    this.state.set(!completed.isOk ? 'error' : completed.data ? 'ready' : 'onboarding');
    // The screen for that state is only drawn on the next render, so the splash goes after it.
    await this.splash.hide();
  }
}
