import { Injectable, inject, signal } from '@angular/core';

import { SetupService } from '@src/app/core/services/setup.service.ts';
import { SplashService } from '@src/app/core/services/splash/splash.service.ts';

export type StartupState = 'loading' | 'onboarding' | 'ready' | 'error';

/** Decides what follows the splash: the initial setup, until it is done once, then the app. */
@Injectable()
export class StartupViewModel {
  private readonly setup = inject(SetupService);
  private readonly splash = inject(SplashService);

  readonly state = signal<StartupState>('loading');

  constructor() {
    void this.start();
  }

  retry(): Promise<void> {
    this.state.set('loading');
    return this.start();
  }

  setupCompleted(): void {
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
