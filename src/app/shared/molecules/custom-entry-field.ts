import { Component, input, output, signal } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { TextField } from '@src/app/shared/atoms/text-field.ts';

/**
 * CustomEntryField - a dashed box with a text field and an "Agregar" button, to add one more item
 * to a list. It emits the trimmed text and clears itself; an empty text emits nothing.
 *
 * @level Molecule
 * @composition TextField
 * @example <app-custom-entry-field title="¿Otro lugar?" placeholder="Ej. Finca" (added)="addPlace($event)" />
 */
@Component({
  selector: 'app-custom-entry-field',
  imports: [Pressable, Text, TextField, View],
  template: `
    <view class="gap-2 rounded-xl border border-dashed border-outline bg-surface-variant/70 p-3">
      <text class="font-body-semibold text-label-sm uppercase text-secondary">{{ title() }}</text>
      <view class="flex-row items-center gap-2">
        <view class="flex-1">
          <app-text-field [label]="title()" [placeholder]="placeholder()" [(value)]="draft" />
        </view>
        <pressable
          accessibilityRole="button"
          accessibilityLabel="Agregar"
          class="rounded-md bg-primary px-4 py-3 active:opacity-90"
          (press)="submit()"
        >
          <text class="font-body-semibold text-label-md text-on-primary">Agregar</text>
        </pressable>
      </view>
    </view>
  `,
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
