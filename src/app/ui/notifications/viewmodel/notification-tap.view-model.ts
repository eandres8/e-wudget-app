import { Injectable, effect, inject, untracked } from '@angular/core';
import { NativeNavigation } from '@ng-native/router';

import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { StartupViewModel } from '@src/app/ui/startup/viewmodel/startup.view-model.ts';

/**
 * Takes the user to the notifications when they press one of the system's. It waits for the app to
 * be ready, because before that there is no stack to push onto. Pressing does not mark as read.
 */
@Injectable()
export class NotificationTapViewModel {
  private readonly startup = inject(StartupViewModel);
  private readonly scheduler = inject(NotificationScheduler);
  private readonly navigation = inject(NativeNavigation);

  constructor() {
    effect(() => {
      if (this.startup.state() !== 'ready' || !this.scheduler.takeTap()) return;
      untracked(() => void this.navigation.push(['/notificaciones']));
    });
  }
}
