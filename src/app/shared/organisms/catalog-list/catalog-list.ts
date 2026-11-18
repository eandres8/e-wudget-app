import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { CatalogRow } from '@src/app/shared/molecules/catalog-row/catalog-row.ts';

/** What the list draws for each managed item. */
export interface CatalogItem {
  id: string;
  icon: string;
  title: string;
  subtitle?: string;
}

/**
 * CatalogList - the registered items of a catalog, with a counter and an empty state.
 *
 * @level Organism
 * @composition CatalogRow
 * @example <catalog-list title="Lugares registrados" [items]="rows" (edit)="edit($event)" (remove)="remove($event)" />
 */
@Component({
  selector: 'catalog-list',
  imports: [CatalogRow, Text, View],
  templateUrl: './catalog-list.html',
})
export class CatalogList {
  readonly title = input.required<string>();
  readonly items = input.required<readonly CatalogItem[]>();
  readonly emptyMessage = input('Aún no hay elementos');
  readonly edit = output<string>();
  readonly remove = output<string>();
}
