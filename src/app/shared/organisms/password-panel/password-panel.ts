import { Component, computed, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';

export type PasswordMode = 'add' | 'change' | 'remove';

const TITLES: Record<PasswordMode, string> = {
  add: 'Agregar contraseña de cifrado',
  change: 'Modificar contraseña actual',
  remove: 'Quitar contraseña de cifrado',
};

/**
 * PasswordPanel - whether the database has a password, and the form to add, change or remove it.
 *
 * @level Organism
 * @composition Icon, FormField, TextField, Button
 * @example <password-panel [enabled]="on()" [mode]="mode()" (start)="mode.set($event)" (submitted)="save()" />
 */
@Component({
  selector: 'password-panel',
  imports: [Button, FormField, Icon, Text, TextField, View],
  templateUrl: './password-panel.html',
})
export class PasswordPanel {
  readonly enabled = input(false);
  readonly mode = input<PasswordMode>();
  readonly error = input('');
  readonly current = model('');
  readonly next = model('');
  readonly start = output<PasswordMode>();
  readonly submitted = output<void>();
  readonly cancelled = output<void>();

  protected readonly title = computed(() => TITLES[this.mode() ?? 'add']);
  protected readonly confirmLabel = computed(() => {
    const mode = this.mode();
    return mode === 'remove' ? 'Quitar clave' : mode === 'change' ? 'Actualizar' : 'Activar cifrado';
  });
  protected readonly asksCurrent = computed(() => this.mode() === 'change' || this.mode() === 'remove');
  protected readonly asksNext = computed(() => this.mode() === 'add' || this.mode() === 'change');
}
