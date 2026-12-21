import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { NAV_ITEMS } from "@src/app/core/constants/nav-items.ts";
import { BottomNav } from "@src/app/shared/organisms/bottom-nav/bottom-nav.ts";

test("draws one tab per destination and marks the active one", async () => {
  await render(BottomNav, {
    inputs: { items: NAV_ITEMS, activePath: "/inicio" },
  });

  expect(screen.getByText("Inicio")).toBeTruthy();
  expect(screen.getByText("Ajustes")).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Inicio", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Ajustes", selected: false }),
  ).toBeTruthy();
});

test("orders the tabs Inicio, Préstamos, Tarjetas, Ajustes", () => {
  expect(NAV_ITEMS.map((item) => item.label)).toEqual([
    "Inicio",
    "Préstamos",
    "Tarjetas",
    "Ajustes",
  ]);
  expect(NAV_ITEMS[2]).toMatchObject({
    path: "/tarjetas",
    icon: "credit_card",
  });
  expect(NAV_ITEMS[1]).toMatchObject({
    path: "/prestamos",
    icon: "account_balance",
  });
});

test("marks Préstamos as the active tab and no other", async () => {
  await render(BottomNav, {
    inputs: { items: NAV_ITEMS, activePath: "/prestamos" },
  });

  expect(
    screen.getByRole("tab", { name: "Préstamos", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Inicio", selected: false }),
  ).toBeTruthy();
});

test("marks Tarjetas as the active tab and no other", async () => {
  await render(BottomNav, {
    inputs: { items: NAV_ITEMS, activePath: "/tarjetas" },
  });

  expect(
    screen.getByRole("tab", { name: "Tarjetas", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Préstamos", selected: false }),
  ).toBeTruthy();
});

test("emits the path of the pressed tab", async () => {
  const select = vi.fn();
  await render(BottomNav, {
    inputs: { items: NAV_ITEMS, activePath: "/inicio" },
    on: { select },
  });

  await userEvent.setup().press(screen.getByRole("tab", { name: "Ajustes" }));
  expect(select).toHaveBeenCalledWith("/ajustes");
});
