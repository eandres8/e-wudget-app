import { Injector } from '@angular/core';
import { expect, test } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { moment } from '@src/app/core/utils/calendar.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

const serviceWith = (all: NotificationRepository['all']) =>
  Injector.create({
    providers: [NotificationService, { provide: NotificationRepository, useValue: { all } }],
  }).get(NotificationService);

const on = (day: number) => {
  const date = moment({ year: 2026, month: 12, day });
  const result = AppNotification.serviceDue(
    { id: `n${day}`, occurredAt: date, isRead: false },
    { serviceId: 'luz', serviceName: 'Luz', icon: 'bolt', dueDate: date, estimatedAmount: Money.of(1) },
  );
  if (!result.isOk) throw result.error;
  return result.data;
};

test('gives the notifications from the latest to the oldest', async () => {
  const service = serviceWith(async () => Result.ok([on(21), on(23), on(22)]));

  const result = await service.notifications();

  expect(result.isOk && result.data.map((notification) => notification.id)).toEqual(['n23', 'n22', 'n21']);
});

test('passes on the failure of the repository', async () => {
  const failure = new Error('locked');

  const result = await serviceWith(async () => Result.fail(failure)).notifications();

  expect(result).toEqual(Result.fail(failure));
});

test('turns a thrown error into a failure', async () => {
  const service = serviceWith(async () => {
    throw new Error('boom');
  });

  expect((await service.notifications()).isOk).toBe(false);
});
