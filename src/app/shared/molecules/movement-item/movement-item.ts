import { Component, computed, input } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Chip } from '@src/app/shared/atoms/chip/chip.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';

/**
 * MovementItem - one row of a movements list: what, its tags, when, and how much.
 *
 * @level Molecule
 * @composition IconBadge, Chip
 */
@Component({
  selector: 'movement-item',
  imports: [Chip, IconBadge, Text, View],
  templateUrl: './movement-item.html',
})
export class MovementItem {
  readonly concept = input.required<string>();
  readonly icon = input.required<string>();
  readonly income = input(false);
  /** The names of the tags the movement carries; there may be none. */
  readonly tags = input<readonly string[]>([]);
  readonly when = input.required<string>();
  readonly amount = input.required<string>();
  readonly detail = input.required<string>();

  protected readonly amountClass = computed(
    () => `font-display text-body-md ${this.income() ? 'text-success' : 'text-primary'}`,
  );
}
