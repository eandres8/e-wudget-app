import { Component, computed, input, model } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { ChoiceChip } from '@src/app/shared/molecules/choice-chip/choice-chip.ts';
import type { ChoiceOption } from '@src/app/shared/molecules/choice-tile/choice-tile.ts';

/**
 * TagPicker - several chips marked at once, up to a limit. Once the limit is reached the unmarked
 * chips are disabled and a note says so; unmarking one frees a place.
 *
 * @level Molecule
 * @composition ChoiceChip, Text
 * @example <tag-picker [options]="tags" [max]="3" [(selected)]="tagIds" />
 */
@Component({
  selector: 'tag-picker',
  imports: [ChoiceChip, Text, View],
  templateUrl: './tag-picker.html',
})
export class TagPicker {
  readonly options = input.required<readonly ChoiceOption[]>();
  /** The ids marked, in the order they were marked. */
  readonly selected = model<readonly string[]>([]);
  readonly max = input(3);

  protected readonly full = computed(() => this.selected().length >= this.max());
  protected readonly note = computed(() => `Máximo ${this.max()} etiquetas`);

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected toggle(id: string): void {
    if (this.isSelected(id)) {
      this.selected.update((current) => current.filter((chosen) => chosen !== id));
    } else if (!this.full()) {
      this.selected.update((current) => [...current, id]);
    }
  }
}
