import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import type { DatabaseInfo } from '@src/app/core/entities/database-info.ts';
import { IconTile } from '@src/app/shared/molecules/icon-tile/icon-tile.ts';
import { StatCell } from '@src/app/shared/molecules/stat-cell/stat-cell.ts';

/**
 * DatabaseInfoCard - the local database file: its name, size, what it holds and whether it is protected.
 *
 * @level Organism
 * @composition IconTile, StatCell
 * @example <database-info-card [info]="info" [protected]="hasPassword()" />
 */
@Component({
  selector: 'database-info-card',
  imports: [IconTile, StatCell, Text, View],
  templateUrl: './database-info-card.html',
})
export class DatabaseInfoCard {
  readonly info = input.required<DatabaseInfo>();
  readonly protected = input(false);

  protected readonly pillClass = computed(
    () => `rounded-full px-2.5 py-1 ${this.protected() ? 'bg-success/10' : 'bg-warning/10'}`,
  );
  protected readonly pillTextClass = computed(
    () => `font-body-semibold text-label-sm ${this.protected() ? 'text-success' : 'text-warning'}`,
  );
  protected readonly statusLabel = computed(() => (this.protected() ? 'Protegida' : 'Sin contraseña'));
}
