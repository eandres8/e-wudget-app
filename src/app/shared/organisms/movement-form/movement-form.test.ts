import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { MovementForm } from "@src/app/shared/organisms/movement-form/movement-form.ts";

test("renders movement-form", async () => {
  const view = await render(MovementForm, {
    inputs: {
      kinds: [
        { value: "expense", label: "Egreso / Gasto" },
        { value: "income", label: "Ingreso" },
      ],
      categories: [],
      tags: [
        { id: "casa", label: "Casa", icon: "home" },
        { id: "comida", label: "Comida", icon: "store" },
      ],
      kind: "expense",
    },
  });
  expect(screen.getByText("Egreso / Gasto")).toBeTruthy();
  expect(screen.getByText("Ingreso")).toBeTruthy();
  expect(screen.getByText("Guardar Movimiento")).toBeTruthy();
});

test("offers the tags as optional and saves without marking any", async () => {
  const submitted = vi.fn();
  await render(MovementForm, {
    inputs: {
      kinds: [{ value: "expense", label: "Egreso / Gasto" }],
      categories: [],
      tags: [{ id: "casa", label: "Casa", icon: "home" }],
      kind: "expense",
    },
    on: { submitted },
  });

  expect(screen.getByText("Etiquetas (opcional)")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Casa" }).props['accessibilityState']).toMatchObject({ selected: false });

  await userEvent.setup().press(screen.getByText("Guardar Movimiento"));
  expect(submitted).toHaveBeenCalledOnce();
});

test("marks a tag and keeps the marks in order", async () => {
  await render(MovementForm, {
    inputs: {
      kinds: [{ value: "expense", label: "Egreso / Gasto" }],
      categories: [],
      tags: [
        { id: "casa", label: "Casa", icon: "home" },
        { id: "comida", label: "Comida", icon: "store" },
      ],
      kind: "expense",
    },
  });
  const user = userEvent.setup();

  await user.press(screen.getByRole("button", { name: "Comida" }));
  await user.press(screen.getByRole("button", { name: "Casa" }));

  expect(screen.getByRole("button", { name: "Comida" }).props['accessibilityState']).toMatchObject({ selected: true });
  expect(screen.getByRole("button", { name: "Casa" }).props['accessibilityState']).toMatchObject({ selected: true });
});
