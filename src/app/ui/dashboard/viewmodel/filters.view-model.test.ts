import { Injector, runInInjectionContext } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MockTagRepository } from '@src/app/core/repositories/tag/mock-tag.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { DashboardSessionViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard-session.view-model.ts';
import { FiltersViewModel } from '@src/app/ui/dashboard/viewmodel/filters.view-model.ts';

let session: DashboardSessionViewModel;
let filters: FiltersViewModel;

beforeEach(() => {
  session = runInInjectionContext(Injector.create({ providers: [DatabaseGeneration] }), () => new DashboardSessionViewModel());
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useClass: MockMovementRepository },
      { provide: TagRepository, useClass: MockTagRepository },
      { provide: DashboardSessionViewModel, useValue: session },
      LedgerService,
      FiltersViewModel,
    ],
  });
  filters = injector.get(FiltersViewModel);
});

test('opens with the applied filter as the draft', () => {
  session.apply(MovementFilter.none.withKind('expense'));
  filters.open();

  expect(filters.visible()).toBe(true);
  expect(filters.kind()).toBe('expense');
});

test('offers every tag, the system\'s included', async () => {
  filters.open();
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(filters.tags().map((tag) => tag.name)).toEqual([
    'Mi Casa',
    'Familia',
    'Arriendo',
    'Préstamos',
    'Tarjeta de Crédito',
    'Cuota',
  ]);
});

test('toggling tags builds a draft with several, and toggling again removes one', () => {
  filters.open();
  filters.toggleTag('home');
  filters.toggleTag('family');
  expect(filters.tagIds()).toEqual(['home', 'family']);

  filters.toggleTag('home');
  expect(filters.tagIds()).toEqual(['family']);

  filters.clearTags();
  expect(filters.tagIds()).toEqual([]);
});

test('choosing changes the draft but not the session until applied', () => {
  filters.open();
  filters.chooseKind('income');
  filters.toggleTag('home');
  filters.toggleTag('family');
  expect(session.filter().activeCount).toBe(0);

  filters.apply();
  expect(session.filter().kind).toBe('income');
  expect(session.filter().tagIds).toEqual(['home', 'family']);
  expect(session.filter().activeCount).toBe(2);
  expect(filters.visible()).toBe(false);
});

test('reopening shows the tags that were applied', () => {
  session.apply(MovementFilter.none.withTags(['home']));
  filters.open();
  expect(filters.tagIds()).toEqual(['home']);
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
  session.apply(MovementFilter.none.withKind('expense').withTags(['home']));
  filters.open();
  filters.clear();

  expect(session.filter().activeCount).toBe(0);
  expect(filters.visible()).toBe(false);
});
