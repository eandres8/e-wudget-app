import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { BottomSheet } from "@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts";

test("renders bottom-sheet", async () => {
  const view = await render(BottomSheet, {
    inputs: { title: "Nuevo Movimiento", eyebrow: "Movimiento financiero", visible: true },
  });
  expect(screen.getByText("Nuevo Movimiento")).toBeTruthy();
  expect(screen.getByText("Movimiento financiero")).toBeTruthy();
});
