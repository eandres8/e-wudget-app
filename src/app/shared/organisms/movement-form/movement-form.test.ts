import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { MovementForm } from "@src/app/shared/organisms/movement-form/movement-form.ts";

test("renders movement-form", async () => {
  const view = await render(MovementForm, {
    inputs: {
      kinds: [
        { id: "expense", label: "Egreso" },
        { id: "income", label: "Ingreso" },
      ],
      categories: [],
      groups: [],
      kind: "expense",
    },
  });
  expect(screen.getByText("Egreso")).toBeTruthy();
  expect(screen.getByText("Ingreso")).toBeTruthy();
  expect(screen.getByText("Registrar movimiento")).toBeTruthy();
});
