import { Component, input, model, output } from '@angular/core';
import { Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button.ts';
import { TextField } from '@src/app/shared/atoms/text-field.ts';
import { AmountField } from '@src/app/shared/molecules/amount-field.ts';
import { ChoiceOption, ChoiceTile } from '@src/app/shared/molecules/choice-tile.ts';
import { FormField } from '@src/app/shared/molecules/form-field.ts';
import { SegmentedToggle, ToggleOption } from '@src/app/shared/molecules/segmented-toggle.ts';

/**
 * MovementForm - the fields to register an income or an expense. State lives in the view model.
 *
 * @level Organism
 * @composition SegmentedToggle, ChoiceTile, FormField, AmountField, TextField, Button
 * @example <app-movement-form [kinds]="kinds" [(kind)]="kind" ... (submitted)="save()" />
 */
@Component({
  selector: 'app-movement-form',
  imports: [AmountField, Button, ChoiceTile, FormField, SegmentedToggle, Text, TextField, View],
  template: `
    <view class="gap-4">
      <app-segmented-toggle [options]="kinds()" [(selected)]="kind" />

      <app-form-field label="Categoría">
        <view class="flex-row gap-2">
          @for (option of categories(); track option.id) {
            <app-choice-tile
              [icon]="option.icon"
              [label]="option.label"
              [selected]="option.id === categoryId()"
              (press)="categoryId.set(option.id)"
            />
          }
        </view>
      </app-form-field>

      <app-form-field label="¿A qué lugar pertenece?">
        <view class="flex-row gap-2">
          @for (option of places(); track option.id) {
            <app-choice-tile
              [icon]="option.icon"
              [label]="option.label"
              [caption]="option.caption ?? ''"
              [selected]="option.id === placeId()"
              (press)="placeId.set(option.id)"
            />
          }
        </view>
      </app-form-field>

      <app-form-field label="Concepto">
        <app-text-field label="Concepto" placeholder="Ej. Pago de arriendo" [(value)]="concept" />
      </app-form-field>

      <app-form-field label="Monto">
        <app-amount-field [(value)]="amount" />
      </app-form-field>

      <app-form-field label="Detalle (opcional)">
        <app-text-field label="Detalle" placeholder="A quién o para qué" [(value)]="detail" />
      </app-form-field>

      @if (error()) {
        <text class="text-body-sm text-danger" accessibilityRole="alert">{{ error() }}</text>
      }

      <view class="gap-1 pt-2">
        <app-button
          label="Registrar movimiento"
          icon="check"
          [disabled]="submitting()"
          (press)="submitted.emit()"
        />
        <app-button label="Cancelar" variant="ghost" (press)="cancelled.emit()" />
      </view>
    </view>
  `,
})
export class MovementForm {
  readonly kinds = input.required<readonly ToggleOption[]>();
  readonly categories = input.required<readonly ChoiceOption[]>();
  readonly places = input.required<readonly ChoiceOption[]>();
  readonly submitting = input(false);
  readonly error = input('');

  readonly kind = model.required<string>();
  readonly categoryId = model<string | undefined>(undefined);
  readonly placeId = model<string | undefined>(undefined);
  readonly concept = model('');
  readonly amount = model('');
  readonly detail = model('');

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
