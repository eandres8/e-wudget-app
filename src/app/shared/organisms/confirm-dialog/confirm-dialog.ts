import { Component, input, output } from '@angular/core';
import { Modal, Pressable, SafeAreaProvider, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';

/**
 * ConfirmDialog - a centred question over a dimmed backdrop, with "Cancelar" and a destructive
 * action. Pressing outside or the Android back button cancels. Nothing is drawn while hidden.
 *
 * @level Organism
 * @composition Button
 * @example <confirm-dialog title="Eliminar préstamo" message="¿Eliminar Davivienda?" [visible]="removing.visible()" (confirmed)="removing.confirm()" (cancelled)="removing.close()" />
 */
@Component({
  selector: 'confirm-dialog',
  imports: [Button, Modal, Pressable, SafeAreaProvider, Text, View],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly visible = input(false);
  readonly confirmLabel = input('Eliminar');
  readonly cancelLabel = input('Cancelar');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
