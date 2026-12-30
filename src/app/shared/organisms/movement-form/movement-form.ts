import { Component, input, model, output } from "@angular/core";
import { ScrollView, Text, View } from "@ng-native/components";
import { Button } from "@src/app/shared/atoms/button/button.ts";
import { ChipSelect } from "@src/app/shared/molecules/chip-select/chip-select.ts";
import { ChoiceChip } from "@src/app/shared/molecules/choice-chip/choice-chip.ts";
import { TagPicker } from "@src/app/shared/molecules/tag-picker/tag-picker.ts";
import { TextField } from "@src/app/shared/atoms/text-field/text-field.ts";
import { AmountField } from "@src/app/shared/molecules/amount-field/amount-field.ts";
import { ChoiceOption } from "@src/app/shared/molecules/choice-tile/choice-tile.ts";
import { FormField } from "@src/app/shared/molecules/form-field/form-field.ts";
import {
  SegmentedToggle,
  ToggleOption,
} from "@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts";

/**
 * MovementForm - the fields to register an income or an expense. State lives in the view model.
 *
 * @level Organism
 * @composition SegmentedToggle, AmountField, TextField, TagPicker, ChoiceChip, ChipSelect, FormField, Button
 * @example <movement-form [kinds]="kinds" [(kind)]="kind" ... (submitted)="save()" />
 */
@Component({
  selector: "movement-form",
  imports: [
    AmountField,
    Button,
    ChipSelect,
    ChoiceChip,
    FormField,
    ScrollView,
    SegmentedToggle,
    TagPicker,
    Text,
    TextField,
    View,
  ],
  templateUrl: "./movement-form.html",
})
export class MovementForm {
  readonly kinds = input.required<readonly ToggleOption[]>();
  readonly categories = input.required<readonly ChoiceOption[]>();
  /** The tags the user can mark; the system's are not offered. */
  readonly tags = input.required<readonly ChoiceOption[]>();
  /** The monthly services an expense can pay. Without any, the field is not shown. */
  readonly services = input<readonly ChoiceOption[]>([]);
  /** Shown under the services: why it is worth choosing one. */
  readonly serviceHint = input("");
  readonly maxTags = input(3);
  readonly submitting = input(false);
  readonly error = input("");

  readonly kind = model.required<string>();
  readonly categoryId = model<string | undefined>(undefined);
  readonly serviceId = model<string | undefined>(undefined);
  readonly tagIds = model<readonly string[]>([]);
  readonly concept = model("");
  readonly amount = model("");

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
