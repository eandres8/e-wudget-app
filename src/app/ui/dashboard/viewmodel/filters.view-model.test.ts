import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';
import { Group } from '@src/app/core/entities/group.ts';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { GroupRepository } from '@src/app/core/repositories/group/group.repository.ts';
import { MockGroupRepository } from '@src/app/core/repositories/group/mock-group.repository.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { DashboardSessionViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard-session.view-model.ts';
import { FiltersViewModel } from '@src/app/ui/dashboard/viewmodel/filters.view-model.ts';

let session: DashboardSessionViewModel;
let filters: FiltersViewModel;
let groups: GroupRepository;

beforeEach(() => {
  session = runInInjectionContext(Injector.create({ providers: [DatabaseGeneration] }), () => new DashboardSessionViewModel());
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useClass: MockMovementRepository },
      { provide: GroupRepository, useClass: MockGroupRepository },
      { provide: DashboardSessionViewModel, useValue: session },
      LedgerService,
      FiltersViewModel,
    ],
  });
  filters = injector.get(FiltersViewModel);
  groups = injector.get(GroupRepository);
});

test('opens with the applied filter as the draft', () => {
  session.apply(MovementFilter.none.withKind('expense'));
  filters.open();

  expect(filters.visible()).toBe(true);
  expect(filters.kind()).toBe('expense');
});

test('offers the groups registered in the app and the loan one', async () => {
  filters.open();
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(filters.groups()).toEqual(['Mi Casa', 'Familia', 'Arriendo', 'Préstamo']);
});

test('does not repeat the loan group when the user already had one by that name', async () => {
  await groups.add(new Group('old', 'Préstamo', 'Grupo personalizado', 'home'));
  filters.open();
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(filters.groups()).toEqual(['Mi Casa', 'Familia', 'Arriendo', 'Préstamo']);
});

test('choosing changes the draft but not the session until applied', () => {
  filters.open();
  filters.chooseKind('income');
  filters.chooseGroup('Mi Casa');
  expect(session.filter().activeCount).toBe(0);

  filters.apply();
  expect(session.filter().kind).toBe('income');
  expect(session.filter().group).toBe('Mi Casa');
  expect(filters.visible()).toBe(false);
});

test('closing discards the draft', () => {
  session.apply(MovementFilter.none.withKind('expense'));
  filters.open();
  filters.chooseKind('income');
  filters.close();
  expect(session.filter().kind).toBe('expense');

  filters.open();
  expect(filters.kind()).toBe('expense');
});

test('clearing removes every filter and closes', () => {
  session.apply(MovementFilter.none.withKind('expense').withGroup('Mi Casa'));
  filters.open();
  filters.clear();

  expect(session.filter().activeCount).toBe(0);
  expect(filters.visible()).toBe(false);
});
