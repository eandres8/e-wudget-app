import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { BottomSheet } from "@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts";

test("renders bottom-sheet", async () => {
  const view = await render(BottomSheet, {
    inputs: { title: "Nuevo egreso", visible: true },
  });
  expect(screen.getByText("Nuevo egreso")).toBeTruthy();
});
