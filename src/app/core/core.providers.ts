import type { Provider } from '@angular/core';

import { DatabaseInfoRepository } from '@src/app/core/repositories/database-info/database-info.repository.ts';
import { MockDatabaseInfoRepository } from '@src/app/core/repositories/database-info/mock-database-info.repository.ts';
import { SqliteDatabaseInfoRepository } from '@src/app/core/repositories/database-info/sqlite-database-info.repository.ts';
import { LoanRepository } from '@src/app/core/repositories/loan/loan.repository.ts';
import { MockLoanRepository } from '@src/app/core/repositories/loan/mock-loan.repository.ts';
import { SqliteLoanRepository } from '@src/app/core/repositories/loan/sqlite-loan.repository.ts';
import { CardPurchaseRepository } from '@src/app/core/repositories/card-purchase/card-purchase.repository.ts';
import { MockCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/mock-card-purchase.repository.ts';
import { SqliteCardPurchaseRepository } from '@src/app/core/repositories/card-purchase/sqlite-card-purchase.repository.ts';
import { CardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/card-subscription.repository.ts';
import { MockCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/mock-card-subscription.repository.ts';
import { SqliteCardSubscriptionRepository } from '@src/app/core/repositories/card-subscription/sqlite-card-subscription.repository.ts';
import { CardPurchaseService } from '@src/app/core/services/card-purchase/card-purchase.service.ts';
import { CardSubscriptionService } from '@src/app/core/services/card-subscription/card-subscription.service.ts';
import { CreditCardRepository } from '@src/app/core/repositories/credit-card/credit-card.repository.ts';
import { MockCreditCardRepository } from '@src/app/core/repositories/credit-card/mock-credit-card.repository.ts';
import { SqliteCreditCardRepository } from '@src/app/core/repositories/credit-card/sqlite-credit-card.repository.ts';
import { CreditCardService } from '@src/app/core/services/credit-card/credit-card.service.ts';
import { LoanService } from '@src/app/core/services/loan/loan.service.ts';
import { MockNotificationRepository } from '@src/app/core/repositories/notification/mock-notification.repository.ts';
import { NotificationRepository } from '@src/app/core/repositories/notification/notification.repository.ts';
import { SqliteNotificationRepository } from '@src/app/core/repositories/notification/sqlite-notification.repository.ts';
import { NotificationService } from '@src/app/core/services/notification/notification.service.ts';
import { NotificationReconciler } from '@src/app/core/services/notification/notification-reconciler.ts';
import { NoopNotificationScheduler } from '@src/app/core/services/notification-scheduler/noop-notification-scheduler.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { DatabaseInfoService } from '@src/app/core/services/database-info.service.ts';
import { MockMovementRepository } from '@src/app/core/repositories/movement/mock-movement.repository.ts';
import { MockTagRepository } from '@src/app/core/repositories/tag/mock-tag.repository.ts';
import { MockProfileRepository } from '@src/app/core/repositories/profile/mock-profile.repository.ts';
import { MockSetupRepository } from '@src/app/core/repositories/setup/mock-setup.repository.ts';
import { MovementRepository } from '@src/app/core/repositories/movement/movement.repository.ts';
import { TagRepository } from '@src/app/core/repositories/tag/tag.repository.ts';
import { ProfileRepository } from '@src/app/core/repositories/profile/profile.repository.ts';
import { SetupRepository } from '@src/app/core/repositories/setup/setup.repository.ts';
import { SqliteMovementRepository } from '@src/app/core/repositories/movement/sqlite-movement.repository.ts';
import { SqliteTagRepository } from '@src/app/core/repositories/tag/sqlite-tag.repository.ts';
import { SqliteProfileRepository } from '@src/app/core/repositories/profile/sqlite-profile.repository.ts';
import { SqliteSetupRepository } from '@src/app/core/repositories/setup/sqlite-setup.repository.ts';
import { MockServiceRepository } from '@src/app/core/repositories/service/mock-service.repository.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { SqliteServiceRepository } from '@src/app/core/repositories/service/sqlite-service.repository.ts';
import { CatalogService } from '@src/app/core/services/catalog.service.ts';
import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { NoopDatabaseFileService } from '@src/app/core/services/database-file/noop-database-file.service.ts';
import { DatabaseGeneration } from '@src/app/core/services/database-generation.ts';
import { DatabaseResetService } from '@src/app/core/services/database-reset.service.ts';
import { LedgerService } from '@src/app/core/services/ledger/ledger.service.ts';
import { NoopSplashService } from '@src/app/core/services/splash/noop-splash.service.ts';
import { ProfileService } from '@src/app/core/services/profile.service.ts';
import { SetupService } from '@src/app/core/services/setup.service.ts';
import { SplashService } from '@src/app/core/services/splash/splash.service.ts';
import { StorageService } from '@src/app/core/services/storage.service.ts';

const services: Provider[] = [
  StorageService,
  LedgerService,
  CatalogService,
  LoanService,
  CreditCardService,
  CardPurchaseService,
  CardSubscriptionService,
  DatabaseInfoService,
  DatabaseGeneration,
  DatabaseResetService,
  ProfileService,
  SetupService,
  NotificationService,
  NotificationReconciler,
];

/**
 * Binds each repository port to its SQLite implementation. `SplashService`, `DatabaseFileService` and
 * `NotificationScheduler` are bound in `main.ts`, to their Expo implementations: they use native
 * modules that tests do not have.
 */
export function provideCore(): Provider[] {
  return [
    { provide: MovementRepository, useClass: SqliteMovementRepository },
    { provide: LoanRepository, useClass: SqliteLoanRepository },
    { provide: CreditCardRepository, useClass: SqliteCreditCardRepository },
    { provide: CardPurchaseRepository, useClass: SqliteCardPurchaseRepository },
    { provide: CardSubscriptionRepository, useClass: SqliteCardSubscriptionRepository },
    { provide: TagRepository, useClass: SqliteTagRepository },
    { provide: ServiceRepository, useClass: SqliteServiceRepository },
    { provide: ProfileRepository, useClass: SqliteProfileRepository },
    { provide: SetupRepository, useClass: SqliteSetupRepository },
    { provide: DatabaseInfoRepository, useClass: SqliteDatabaseInfoRepository },
    { provide: NotificationRepository, useClass: SqliteNotificationRepository },
    ...services,
  ];
}

/** The same bindings over in-memory mock data, for tests and previews. */
export function provideCoreMocks(): Provider[] {
  return [
    { provide: MovementRepository, useClass: MockMovementRepository },
    { provide: LoanRepository, useClass: MockLoanRepository },
    { provide: CreditCardRepository, useClass: MockCreditCardRepository },
    { provide: CardPurchaseRepository, useClass: MockCardPurchaseRepository },
    { provide: CardSubscriptionRepository, useClass: MockCardSubscriptionRepository },
    { provide: TagRepository, useClass: MockTagRepository },
    { provide: ServiceRepository, useClass: MockServiceRepository },
    { provide: ProfileRepository, useClass: MockProfileRepository },
    { provide: SetupRepository, useClass: MockSetupRepository },
    { provide: DatabaseInfoRepository, useClass: MockDatabaseInfoRepository },
    { provide: NotificationRepository, useClass: MockNotificationRepository },
    { provide: SplashService, useClass: NoopSplashService },
    { provide: DatabaseFileService, useClass: NoopDatabaseFileService },
    { provide: NotificationScheduler, useClass: NoopNotificationScheduler },
    ...services,
  ];
}
