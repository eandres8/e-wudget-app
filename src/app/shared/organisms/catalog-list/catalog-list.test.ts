import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { CatalogList } from "@src/app/shared/organisms/catalog-list/catalog-list.ts";

const items = [
  { id: "home", icon: "home", title: "Mi Casa", subtitle: "Residencia" },
  { id: "store", icon: "store", title: "Local" },
];

test("lists the items with a counter", async () => {
  await render(CatalogList, { inputs: { title: "Etiquetas", items } });
  expect(screen.getByText("Mi Casa")).toBeTruthy();
  expect(screen.getByText("Local")).toBeTruthy();
  expect(screen.getByText("2 activos")).toBeTruthy();
});

test("says so when there is nothing to list", async () => {
  await render(CatalogList, {
    inputs: { title: "Etiquetas", items: [], emptyMessage: "Sin etiquetas" },
  });
  expect(screen.getByText("Sin etiquetas")).toBeTruthy();
});

test("emits the id of the item to edit or remove", async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CatalogList, {
    inputs: { title: "Etiquetas", items },
    on: { edit, remove },
  });

  const user = userEvent.setup();
  await user.press(screen.getByRole("button", { name: "Editar Local" }));
  await user.press(screen.getByRole("button", { name: "Eliminar Mi Casa" }));
  expect(edit).toHaveBeenCalledWith("store");
  expect(remove).toHaveBeenCalledWith("home");
});

const system = { id: "system-loan", icon: "account_balance", title: "Préstamos", locked: true };

test("lists a system item without edit or delete, and does not count it", async () => {
  await render(CatalogList, { inputs: { title: "Etiquetas", items: [...items, system] } });

  expect(screen.getByText("Préstamos")).toBeTruthy();
  expect(screen.getByText("Sistema")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Editar Préstamos" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Eliminar Préstamos" })).toBeNull();
  expect(screen.getByText("2 activos")).toBeTruthy();
});

test("with only system items it still says there is none of the user's", async () => {
  await render(CatalogList, {
    inputs: { title: "Etiquetas", items: [system], emptyMessage: "Sin etiquetas propias" },
  });

  expect(screen.getByText("Sin etiquetas propias")).toBeTruthy();
  expect(screen.getByText("0 activos")).toBeTruthy();
  expect(screen.getByText("Préstamos")).toBeTruthy();
});
