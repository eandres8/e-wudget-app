import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { CatalogForm } from "@src/app/shared/organisms/catalog-form/catalog-form.ts";

const inputs = {
  title: "Crear etiqueta",
  icons: ["home", "store"],
  icon: "home",
  nameLabel: "Nombre de la etiqueta",
};

test("offers to save a new item", async () => {
  const submitted = vi.fn();
  await render(CatalogForm, { inputs, on: { submitted } });
  expect(screen.getByText("Crear etiqueta")).toBeTruthy();

  await userEvent
    .setup()
    .press(screen.getByRole("button", { name: "Guardar" }));
  expect(submitted).toHaveBeenCalledOnce();
});

test("offers to save changes or cancel while editing", async () => {
  const cancelled = vi.fn();
  await render(CatalogForm, {
    inputs: { ...inputs, editing: true },
    on: { cancelled },
  });
  expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeTruthy();

  await userEvent
    .setup()
    .press(screen.getByRole("button", { name: "Cancelar" }));
  expect(cancelled).toHaveBeenCalledOnce();
});

test("shows the error it is given", async () => {
  await render(CatalogForm, {
    inputs: { ...inputs, error: "Ingresa un nombre" },
  });
  expect(screen.getByText("Ingresa un nombre")).toBeTruthy();
});
