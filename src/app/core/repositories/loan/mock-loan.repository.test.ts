import { Injector } from '@angular/core';
import { beforeEach, expect, test } from 'vitest';

import { MovementFilter } from '@src/app/core/entities/movement-filter.ts';
import { Period } from '@src/app/core/entities/period.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MockLoanRepository } from '@src/app/core/repositories/loan/mock-loan.repository.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { addMonths, now } from '@src/app/core/utils/calendar.ts';

let loans: LoanRepository;
let movements: MovementRepository;

beforeEach(() => {
  const injector = Injector.create({
    providers: [
      { provide: MovementRepository, useClass: MockMovementRepository },
      { provide: LoanRepository, useClass: MockLoanRepository },
    ],
  });
  loans = injector.get(LoanRepository);
  movements = injector.get(MovementRepository);
});

/** The loan payments recorded over the last year. */
const recorded = async () => {
  const filter = MovementFilter.none.withTags(['system-loan']);
  const months = await Promise.all(
    Array.from({ length: 12 }, (_, back) => movements.inPeriod(Period.of(addMonths(now(), -back)), filter)),
  );
  return months.flatMap((month) => (month.isOk ? month.data : []));
};

test('starts with one loan per payment state', async () => {
  const all = await loans.all();

  expect(all.isOk && all.data.map((loan) => loan.statusOn(now()))).toEqual(['current', 'pending', 'overdue']);
});

test('the demo payments are movements tagged with the loan tag', async () => {
  expect(await recorded()).toHaveLength(9);
});

test('removing a loan removes its movements', async () => {
  await loans.remove('bancolombia');

  expect(await recorded()).toHaveLength(5);
});
