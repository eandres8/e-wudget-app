import { Component, input, model, output } from "@angular/core";
import { ScrollView, Text, View } from "@ng-native/components";
import { Button } from "@src/app/shared/atoms/button/button.ts";
import { ChoiceChip } from "@src/app/shared/molecules/choice-chip/choice-chip.ts";
import { TextField } from "@src/app/shared/atoms/text-field/text-field.ts";
import { AmountField } from "@src/app/shared/molecules/amount-field/amount-field.ts";
import {
  ChoiceOption,
  ChoiceTile,
} from "@src/app/shared/molecules/choice-tile/choice-tile.ts";
import { FormField } from "@src/app/shared/molecules/form-field/form-field.ts";
import {
  SegmentedToggle,
  ToggleOption,
} from "@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts";

/**
 * MovementForm - the fields to register an income or an expense. State lives in the view model.
 *
 * @level Organism
 * @composition SegmentedToggle, AmountField, TextField, ChoiceTile, ChoiceChip, FormField, Button
 * @example <movement-form [kinds]="kinds" [(kind)]="kind" ... (submitted)="save()" />
 */
@Component({
  selector: "movement-form",
  imports: [
    AmountField,
    Button,
    ChoiceChip,
    ChoiceTile,
    FormField,
    ScrollView,
    SegmentedToggle,
    Text,
    TextField,
    View,
  ],
  templateUrl: "./movement-form.html",
})
export class MovementForm {
  readonly kinds = input.required<readonly ToggleOption[]>();
  readonly categories = input.required<readonly ChoiceOption[]>();
  readonly groups = input.required<readonly ChoiceOption[]>();
  readonly submitting = input(false);
  readonly error = input("");

  readonly kind = model.required<string>();
  readonly categoryId = model<string | undefined>(undefined);
  readonly groupId = model<string | undefined>(undefined);
  readonly concept = model("");
  readonly amount = model("");

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
