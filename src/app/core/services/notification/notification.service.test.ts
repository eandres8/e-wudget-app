import { Injector } from '@angular/core';
import { expect, test, vi } from 'vitest';
import { AppNotification } from '@src/app/core/entities/app-notification.ts';
import { Money } from '@src/app/core/entities/money.ts';
import type { PlannedNotification } from '@src/app/core/entities/notification-plan/notification-plan.ts';
import { MockNotificationRepository } from '@src/app/core/repositories/notification/mock-notification.repository.ts';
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

const mockService = () => {
  const injector = Injector.create({
    providers: [NotificationService, { provide: NotificationRepository, useClass: MockNotificationRepository }],
  });
  return { service: injector.get(NotificationService), repository: injector.get(NotificationRepository) };
};
const NOW = moment({ year: 2026, month: 12, day: 23, hours: 10 });
const DAY = moment({ year: 2026, month: 12, day: 23 });
const planned: PlannedNotification = {
  id: 'new',
  eventOn: DAY,
  reminders: [DAY],
  since: DAY,
  content: { kind: 'service-due', serviceId: 'luz', serviceName: 'Luz', icon: 'bolt', dueDate: DAY, estimatedAmount: Money.of(1) },
};

test('there is something unread until the last one is read', async () => {
  const { service } = mockService();
  await vi.waitFor(() => expect(service.hasUnread()).toBe(true));

  await service.markRead('cutoff-nu');
  expect([service.hasUnread(), service.revision()]).toEqual([true, 1]);

  await service.markRead('due-luz');
  expect([service.hasUnread(), service.revision()]).toEqual([false, 2]);
});

test('a new notification from the plan is unread, and planning it again changes nothing', async () => {
  const { service } = mockService();
  await service.clear();
  expect(service.hasUnread()).toBe(false);
  const before = service.revision();

  await service.reconcile([planned], NOW);
  expect([service.hasUnread(), service.revision()]).toEqual([true, before + 1]);

  await service.reconcile([planned], NOW);
  expect(service.revision()).toBe(before + 1);
});

test('a failed write changes neither the revision nor what is unread', async () => {
  const { service, repository } = mockService();
  await vi.waitFor(() => expect(service.hasUnread()).toBe(true));
  vi.spyOn(repository, 'markRead').mockRejectedValue(new Error('disk'));

  expect((await service.markRead('cutoff-nu')).isOk).toBe(false);

  expect([service.hasUnread(), service.revision()]).toEqual([true, 0]);
});
