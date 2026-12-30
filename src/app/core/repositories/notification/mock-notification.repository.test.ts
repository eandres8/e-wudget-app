import { expect, test } from 'vitest';
import { MockNotificationRepository } from '@src/app/core/repositories/notification/mock-notification.repository.ts';

test('gives one notification of each kind, two unread, with the estimated service', async () => {
  const result = await new MockNotificationRepository().all();
  if (!result.isOk) throw result.error;
  const contents = result.data.map((notification) => notification.content);

  expect(contents.map((content) => content.kind)).toEqual(['card-cutoff', 'service-due', 'subscription-charge']);
  expect(result.data.filter((notification) => !notification.isRead)).toHaveLength(2);
  const service = contents.find((content) => content.kind === 'service-due');
  expect(service?.estimatedAmount.pesos).toBe(178_400);
});

test('marks one as read, keeps it through an update, and clears them all', async () => {
  const repository = new MockNotificationRepository();
  const ids = async () => {
    const all = await repository.all();
    return all.isOk ? all.data.filter(({ isRead }) => !isRead).map(({ id }) => id) : [];
  };
  const before = await repository.all();
  if (!before.isOk) throw before.error;

  await repository.markRead('cutoff-nu');
  await repository.apply({ added: [], updated: [before.data[0]], removedIds: [] });
  expect(await ids()).toEqual(['due-luz']);

  await repository.clear();
  expect(await repository.all()).toMatchObject({ data: [] });
});
