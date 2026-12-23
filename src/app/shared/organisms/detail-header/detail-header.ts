import { Component, input, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { IconButton } from '@src/app/shared/molecules/icon-button/icon-button.ts';

/**
 * DetailHeader - the bar of a pushed page: back on the left, the title in the middle and an
 * edit action on the right. Both sides share a width so the title stays centred.
 *
 * @level Organism
 * @composition IconButton
 * @example <detail-header title="Detalle del Préstamo" (back)="vm.back()" (edit)="vm.editing.open()" />
 */
@Component({
  selector: 'detail-header',
  imports: [IconButton, Text, View],
  templateUrl: './detail-header.html',
})
export class DetailHeader {
  readonly title = input.required<string>();
  /** A short line under the title; nothing is drawn without it. */
  readonly subtitle = input<string>();
  /** Hides the edit action, for a page that has nothing to edit. */
  readonly editable = input(true);
  /** The accessible name of the edit action. */
  readonly editLabel = input('Editar préstamo');

  readonly back = output<void>();
  readonly edit = output<void>();
}
