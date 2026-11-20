import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { CatalogList } from "@src/app/shared/organisms/catalog-list/catalog-list.ts";

const items = [
  { id: "home", icon: "home", title: "Mi Casa", subtitle: "Residencia" },
  { id: "store", icon: "store", title: "Local" },
];

test("lists the items with a counter", async () => {
  await render(CatalogList, { inputs: { title: "Lugares", items } });
  expect(screen.getByText("Mi Casa")).toBeTruthy();
  expect(screen.getByText("Local")).toBeTruthy();
  expect(screen.getByText("2 activos")).toBeTruthy();
});

test("says so when there is nothing to list", async () => {
  await render(CatalogList, {
    inputs: { title: "Lugares", items: [], emptyMessage: "Sin lugares" },
  });
  expect(screen.getByText("Sin lugares")).toBeTruthy();
});

test("emits the id of the item to edit or remove", async () => {
  const edit = vi.fn();
  const remove = vi.fn();
  await render(CatalogList, {
    inputs: { title: "Lugares", items },
    on: { edit, remove },
  });

  const user = userEvent.setup();
  await user.press(screen.getByRole("button", { name: "Editar Local" }));
  await user.press(screen.getByRole("button", { name: "Eliminar Mi Casa" }));
  expect(edit).toHaveBeenCalledWith("store");
  expect(remove).toHaveBeenCalledWith("home");
});
