import { Component, input, output, signal } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';

/**
 * CustomEntryField - a dashed box with a text field and an "Agregar" button, to add one more item
 * to a list. It emits the trimmed text and clears itself; an empty text emits nothing.
 *
 * @level Molecule
 * @composition TextField
 * @example <custom-entry-field title="¿Otra etiqueta?" placeholder="Ej. Ahorro" (added)="addTag($event)" />
 */
@Component({
  selector: 'custom-entry-field',
  imports: [Pressable, Text, TextField, View],
  templateUrl: './custom-entry-field.html',
})
export class CustomEntryField {
  readonly title = input.required<string>();
  readonly placeholder = input('');
  readonly added = output<string>();

  protected readonly draft = signal('');

  protected submit(): void {
    const name = this.draft().trim();
    if (!name) return;
    this.added.emit(name);
    this.draft.set('');
  }
}
