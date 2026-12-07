import { Injectable, signal } from '@angular/core';

/**
 * Counts how many times the database has been recreated. Anything that keeps what it read from the
 * database (a cache, a screen's state) compares this with the value it saw and starts over when it
 * changed. A new cache that does not consult it will serve data from the deleted database.
 */
@Injectable()
export class DatabaseGeneration {
  private readonly count = signal(0);
  readonly value = this.count.asReadonly();

  bump(): void {
    this.count.update((n) => n + 1);
  }
}
