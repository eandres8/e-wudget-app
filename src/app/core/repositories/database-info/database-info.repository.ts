import type { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import type { Result } from '@src/app/core/utils/types/result.type.ts';

/** Port: what the local database holds. Answers with a `Result`. */
export abstract class DatabaseInfoRepository {
  abstract read(): Promise<Result<DatabaseInfo>>;
}
