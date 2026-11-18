import { Component, computed, input, output } from '@angular/core';
import { Pressable, Text, View } from '@ng-native/components';
import { Checkbox } from '@src/app/shared/atoms/checkbox/checkbox.ts';
import { Icon } from '@src/app/shared/atoms/icon/icon.ts';

/**
 * SelectableRow - an icon, a title and a subtitle, with a checkbox at the end. One tap toggles it.
 *
 * @level Molecule
 * @composition Icon, Checkbox
 * @example <selectable-row icon="home" title="Mi Casa" subtitle="Residencia" [selected]="true" (toggle)="pick()" />
 */
@Component({
  selector: 'selectable-row',
  imports: [Checkbox, Icon, Pressable, Text, View],
  templateUrl: './selectable-row.html',
})
export class SelectableRow {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly selected = input(false);
  readonly toggle = output<void>();

  protected readonly rowClass = computed(
    () =>
      `flex-row items-center justify-between rounded-xl border p-3.5 bg-surface ${
        this.selected() ? 'border-primary' : 'border-outline'
      }`,
  );
}
