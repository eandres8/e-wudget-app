import { Component, input, output } from "@angular/core";
import {
  Modal,
  Pressable,
  SafeAreaProvider,
  ScrollView,
  Text,
  View,
} from "@ng-native/components";
import { Icon } from "@src/app/shared/atoms/icon/icon.ts";

/**
 * BottomSheet - a panel that slides up from the bottom over a dimmed backdrop.
 * `<modal>` has no detents, so it is a transparent modal with a rounded container anchored below.
 *
 * @level Organism
 * @composition Icon
 * @example <bottom-sheet eyebrow="Movimiento financiero" title="Nuevo Movimiento" [visible]="open()" (closed)="open.set(false)">...</bottom-sheet>
 */
@Component({
  selector: "bottom-sheet",
  imports: [Icon, Modal, Pressable, SafeAreaProvider, ScrollView, Text, View],
  templateUrl: "./bottom-sheet.html",
})
export class BottomSheet {
  readonly title = input.required<string>();
  /** A small line over the title, such as "Refinar listado". */
  readonly eyebrow = input('');
  readonly visible = input(false);
  readonly closed = output<void>();
}
