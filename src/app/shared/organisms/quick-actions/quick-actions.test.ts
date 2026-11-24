import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import { QuickActions } from "@src/app/shared/organisms/quick-actions/quick-actions.ts";

test("offers only Registrar and Filtros", async () => {
  await render(QuickActions, { inputs: {} });
  expect(screen.getByRole("button", { name: "Registrar" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Filtros" })).toBeTruthy();
  expect(screen.queryByText("Servicios")).toBeNull();
  expect(screen.queryByText("Factura")).toBeNull();
  expect(screen.queryByText("Análisis")).toBeNull();
});

test("shows a badge only while filters are active", async () => {
  const view = await render(QuickActions, { inputs: { activeFilters: 0 } });
  expect(screen.queryByLabelText("Filtros activos")).toBeNull();

  await view.rerender({ inputs: { activeFilters: 2 } });
  expect(screen.getByText("2")).toBeTruthy();
});

test("emits register and filters", async () => {
  const register = vi.fn();
  const filters = vi.fn();
  await render(QuickActions, { inputs: {}, on: { register, filters } });
  const user = userEvent.setup();

  await user.press(screen.getByRole("button", { name: "Registrar" }));
  await user.press(screen.getByRole("button", { name: "Filtros" }));

  expect(register).toHaveBeenCalledOnce();
  expect(filters).toHaveBeenCalledOnce();
});
