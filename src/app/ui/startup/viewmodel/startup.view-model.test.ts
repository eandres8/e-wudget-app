import { Injector } from '@angular/core';
import { Router } from '@angular/router';
import { expect, test, vi } from 'vitest';

import { DatabaseAlias } from '@src/app/core/entities/database-alias.ts';
import { UserProfile } from '@src/app/core/entities/user-profile.ts';
import { Group } from '@src/app/core/entities/group.ts';
import { InitialSetup } from '@src/app/core/entities/initial-setup.ts';
import { MockSetupRepository } from '@src/app/core/repositories/setup/mock-setup.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { NoopSplashService } from '@src/app/core/services/splash/noop-splash.service.ts';
import { SplashService } from '@src/app/core/services/splash/splash.service.ts';
import { StartupViewModel } from '@src/app/ui/startup/viewmodel/startup.view-model.ts';

const create = async (completed: boolean) => {
  const setups = new MockSetupRepository();
  if (completed) {
    const setup = InitialSetup.create(new UserProfile('Ana'), DatabaseAlias.default, [new Group('casa', 'Casa', '', 'home')], []);
    if (setup.isOk) await setups.complete(setup.data);
  }
  const navigateByUrl = vi.fn(async () => true);
  const injector = Injector.create({
    providers: [
      { provide: SetupRepository, useValue: setups },
      { provide: SplashService, useClass: NoopSplashService },
      { provide: Router, useValue: { navigateByUrl } },
      DatabaseGeneration,
      SetupService,
      StartupViewModel,
    ],
  });
  const startup = injector.get(StartupViewModel);
  await vi.waitFor(() => expect(startup.state()).not.toBe('loading'));
  return { startup, generation: injector.get(DatabaseGeneration), navigateByUrl };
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
