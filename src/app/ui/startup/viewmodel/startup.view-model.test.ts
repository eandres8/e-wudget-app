import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { render } from '@ng-native/testing';
import { expect, test, vi } from 'vitest';

import { provideCoreMocks } from '@src/app/core/core.providers.ts';
import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { Tag } from '@src/app/core/entities/tag.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { MockSetupRepository } from '@src/app/core/repositories/setup/mock-setup.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { NotificationReconciler } from '@src/app/core/services/notification/notification-reconciler.ts';
import { StartupViewModel } from '@src/app/ui/startup/viewmodel/startup.view-model.ts';

@Component({ selector: 'startup-probe', template: '', providers: [StartupViewModel] })
class Probe {
  readonly startup = inject(StartupViewModel);
}

const create = async (completed: boolean) => {
  const setups = new MockSetupRepository();
  if (completed) {
    const setup = InitialSetup.create(new UserProfile('Ana'), DatabaseAlias.default, [new Tag('casa', 'Casa', '', 'home')], []);
    if (setup.isOk) await setups.complete(setup.data);
  }
  const navigateByUrl = vi.fn(async () => true);
  const start = vi.fn();
  const view = await render(Probe, {
    providers: [
      provideCoreMocks(),
      { provide: SetupRepository, useValue: setups },
      { provide: NotificationReconciler, useValue: { start } },
      { provide: Router, useValue: { navigateByUrl } },
    ] as never,
  });
  const { startup } = view.componentRef.instance;
  await vi.waitFor(() => expect(startup.state()).not.toBe('loading'));
  return { startup, generation: view.componentRef.injector.get(DatabaseGeneration), navigateByUrl, start };
};

test('an unconfigured database starts on the onboarding', async () => {
  const { startup } = await create(false);
  expect(startup.state()).toBe('onboarding');
});

test('a configured database starts on the app', async () => {
  const { startup } = await create(true);
  expect(startup.state()).toBe('ready');
});

test('goes back to the onboarding when the database is recreated', async () => {
  const { startup, generation } = await create(true);

  generation.bump();

  expect(startup.state()).toBe('onboarding');
});

test('completing the setup enters through Inicio', async () => {
  const { startup, navigateByUrl } = await create(false);

  await startup.setupCompleted();

  expect(navigateByUrl).toHaveBeenCalledWith('/inicio');
  expect(startup.state()).toBe('ready');
});

test('the notifications start once the app is ready, not during the initial setup', async () => {
  const configured = await create(true);
  await vi.waitFor(() => expect(configured.start).toHaveBeenCalled());

  const { startup, start } = await create(false);
  await new Promise((resolve) => setTimeout(resolve));
  expect(start).not.toHaveBeenCalled();

  await startup.setupCompleted();
  await vi.waitFor(() => expect(start).toHaveBeenCalled());
});
