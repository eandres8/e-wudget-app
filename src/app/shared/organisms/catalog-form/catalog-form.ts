import { Component, input, model, output } from "@angular/core";
import { Text, View } from "@ng-native/components";
import { Button } from "@src/app/shared/atoms/button/button.ts";
import { TextField } from "@src/app/shared/atoms/text-field/text-field.ts";
import { FormField } from "@src/app/shared/molecules/form-field/form-field.ts";
import { IconPicker } from "@src/app/shared/molecules/icon-picker/icon-picker.ts";

/**
 * CatalogForm - the form that creates an item of a catalog, or edits the one being edited:
 * a name and an icon, saved or cancelled.
 *
 * @level Organism
 * @composition FormField, TextField, IconPicker, Button
 * @example <catalog-form title="Crear etiqueta" [icons]="icons" [(name)]="name" [(icon)]="icon" (submitted)="save()" />
 */
@Component({
  selector: "catalog-form",
  imports: [Button, FormField, IconPicker, Text, TextField, View],
  templateUrl: "./catalog-form.html",
})
export class CatalogForm {
  readonly title = input.required<string>();
  readonly nameLabel = input("Nombre");
  readonly placeholder = input("");
  readonly icons = input.required<readonly string[]>();
  readonly editing = input(false);
  readonly busy = input(false);
  readonly error = input("");
  readonly name = model("");
  readonly icon = model.required<string>();
  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
