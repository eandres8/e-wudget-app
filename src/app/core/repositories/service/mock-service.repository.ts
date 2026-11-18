import { Injectable } from '@angular/core';

import { MonthlyService } from '@src/app/core/entities/monthly-service.ts';
import { ServiceRepository } from '@src/app/core/repositories/service/service.repository.ts';
import { Result } from '@src/app/core/utils/types/result.type.ts';

/** In-memory monthly services, for tests and previews. */
@Injectable()
export class MockServiceRepository extends ServiceRepository {
  private services: readonly MonthlyService[] = [
    new MonthlyService('agua', 'Agua', 'water_drop'),
    new MonthlyService('luz', 'Luz / Energía', 'bolt'),
    new MonthlyService('internet', 'Internet', 'wifi'),
  ];

  async all(): Promise<Result<readonly MonthlyService[]>> {
    return Result.ok(this.services);
  }

  async add(service: MonthlyService): Promise<Result<void>> {
    this.services = [...this.services, service];
    return Result.ok(undefined);
  }

  async update(service: MonthlyService): Promise<Result<void>> {
    this.services = this.services.map((current) => (current.equals(service) ? service : current));
    return Result.ok(undefined);
  }

  async remove(id: string): Promise<Result<void>> {
    this.services = this.services.filter((service) => service.id !== id);
    return Result.ok(undefined);
  }
}
