import { Injector, runInInjectionContext } from '@angular/core';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DashboardSessionViewModel } from '@src/app/ui/dashboard/viewmodel/dashboard-session.view-model.ts';

const november = Period.from(2026, 11);
let session: DashboardSessionViewModel;
let generation: DatabaseGeneration;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
  const injector = Injector.create({ providers: [DatabaseGeneration] });
  generation = injector.get(DatabaseGeneration);
  session = runInInjectionContext(injector, () => new DashboardSessionViewModel());
});
afterEach(() => vi.useRealTimers());

test('a cold start shows the current month with no filter', () => {
  expect(session.period().equals(november)).toBe(true);
  expect(session.filter().activeCount).toBe(0);
});

test('steps between months, keeping the filter', () => {
  session.setFirstPeriod(Period.from(2026, 8));
  session.apply(MovementFilter.none.withKind('expense'));

  session.previousPeriod();
  expect(session.period().label).toBe('Octubre 2026');
  expect(session.filter().kind).toBe('expense');

  session.nextPeriod();
  expect(session.period().equals(november)).toBe(true);
});

test('cannot go past the current month', () => {
  expect(session.canGoNext()).toBe(false);
  session.nextPeriod();
  session.goTo(Period.from(2027, 1));
  expect(session.period().equals(november)).toBe(true);
});

test('cannot go before the month of the first movement', () => {
  session.setFirstPeriod(Period.from(2026, 10));
  session.previousPeriod();
  expect(session.canGoPrevious()).toBe(false);

  session.previousPeriod();
  session.goTo(Period.from(2026, 8));
  expect(session.period().label).toBe('Octubre 2026');
});

test('with no movements the current month is both limits', () => {
  expect(session.canGoPrevious()).toBe(false);
  expect(session.canGoNext()).toBe(false);
});

test('jumps to any allowed month and back to the current one', () => {
  session.setFirstPeriod(Period.from(2025, 3));
  session.goTo(Period.from(2025, 3));
  expect(session.period().label).toBe('Marzo 2025');

  session.goToCurrent();
  expect(session.period().equals(november)).toBe(true);
});

test('applies and clears filters', () => {
  session.apply(MovementFilter.none.withKind('income').withGroup('Mi Casa'));
  expect(session.filter().activeCount).toBe(2);

  session.clearFilters();
  expect(session.filter().activeCount).toBe(0);
});

test('goes back to the current month and no filter when the database is recreated', () => {
  session.setFirstPeriod(Period.from(2026, 8));
  session.previousPeriod();
  session.apply(MovementFilter.none.withKind('expense'));

  generation.bump();

  expect(session.period().equals(november)).toBe(true);
  expect(session.filter().activeCount).toBe(0);
  expect(session.canGoPrevious()).toBe(false);
});
