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

const serviceField = {
  kinds: [
    { value: "expense", label: "Egreso / Gasto" },
    { value: "income", label: "Ingreso" },
  ],
  categories: [],
  tags: [],
  services: [{ id: "agua", label: "Agua", icon: "water_drop" }],
  serviceHint: "Elige uno",
  kind: "expense",
};

test("offers the services in an expense, with the hint", async () => {
  await render(MovementForm, { inputs: serviceField });

  expect(screen.getByText("Servicio (opcional)")).toBeTruthy();
  expect(screen.getByText("Elige uno")).toBeTruthy();
  await userEvent.setup().press(screen.getByRole("button", { name: "Agua" }));
  expect(screen.getByRole("button", { name: "Agua" }).props['accessibilityState']).toMatchObject({ selected: true });
});

test.each([
  ["in an income", { kind: "income" }],
  ["without services", { services: [] }],
])("does not show the service field %s", async (_, changes) => {
  await render(MovementForm, { inputs: { ...serviceField, ...changes } });

  expect(screen.getByText("Guardar Movimiento")).toBeTruthy();
  expect(screen.queryByText("Servicio (opcional)")).toBeNull();
});
