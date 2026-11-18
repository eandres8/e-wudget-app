import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import { IconButton } from '@src/app/shared/molecules/icon-button/icon-button.ts';

/**
 * CatalogRow - one managed item (a group, a service) with its edit and delete actions.
 *
 * @level Molecule
 * @composition IconBadge, IconButton
 * @example <catalog-row icon="home" title="Mi Casa" subtitle="Residencia" (edit)="edit()" (remove)="remove()" />
 */
@Component({
  selector: 'catalog-row',
  imports: [IconBadge, IconButton, Text, View],
  templateUrl: './catalog-row.html',
})
export class CatalogRow {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly edit = output<void>();
  readonly remove = output<void>();
}
