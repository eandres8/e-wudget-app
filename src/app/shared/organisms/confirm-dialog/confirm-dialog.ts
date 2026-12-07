import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { Modal, Pressable, SafeAreaProvider, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';

export interface ConfirmDetail {
  readonly label: string;
  readonly value: string;
}

/**
 * ConfirmDialog - a centred question over a dimmed backdrop, with "Cancelar" and a destructive
 * action. Pressing outside or the Android back button cancels. Nothing is drawn while hidden.
 *
 * `details` lists what the action touches, as label and value rows under the message.
 *
 * With `confirmationText` the action stays disabled until the user types that text exactly (case
 * matters, surrounding spaces do not): the confirmation for what cannot be undone. `busy` locks
 * both buttons while the action runs and `error` shows why it failed, leaving the dialog open.
 *
 * @level Organism
 * @composition Button, TextField
 * @example <confirm-dialog title="Eliminar préstamo" message="¿Eliminar Davivienda?" [visible]="removing.visible()" (confirmed)="removing.confirm()" (cancelled)="removing.close()" />
 * @example <confirm-dialog title="Eliminar base de datos" message="No se puede deshacer." confirmationText="ewudget.db" [busy]="busy()" [error]="error()" [visible]="open()" (confirmed)="erase()" (cancelled)="close()" />
 */
@Component({
  selector: 'confirm-dialog',
  imports: [Button, Modal, Pressable, SafeAreaProvider, Text, TextField, View],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly details = input<readonly ConfirmDetail[]>([]);
  readonly visible = input(false);
  readonly confirmLabel = input('Eliminar');
  readonly cancelLabel = input('Cancelar');
  /** What the user must type before the action is enabled. Without it the action is always enabled. */
  readonly confirmationText = input<string>();
  /** The action is running: both buttons are locked and the confirm one says so. */
  readonly busy = input(false);
  readonly busyLabel = input('Eliminando…');
  /** Why the action failed, shown in the dialog. */
  readonly error = input<string>();

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  /** What was typed. It starts empty again every time the dialog is shown. */
  protected readonly typed = linkedSignal({ source: this.visible, computation: () => '' });

  protected readonly confirmDisabled = computed(() => {
    const required = this.confirmationText();
    return this.busy() || (required !== undefined && this.typed().trim() !== required);
  });

  protected confirm(): void {
    if (!this.confirmDisabled()) this.confirmed.emit();
  }

  protected cancel(): void {
    if (!this.busy()) this.cancelled.emit();
  }
}
