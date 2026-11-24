import { expect, test, vi } from "vitest";
import { render, screen, userEvent } from "@ng-native/testing";
import {
  PeriodMovements,
  type MovementRow,
} from "@src/app/shared/organisms/period-movements/period-movements.ts";

const row = (id: string, concept: string): MovementRow => ({
  id,
  concept,
  icon: "bolt",
  income: false,
  group: "Mi Casa",
  when: "08 Nov",
  amount: "-$1.000",
  detail: "Detalle",
});

test("lists every row with a count", async () => {
  await render(PeriodMovements, {
    inputs: { rows: [row("a", "Luz"), row("b", "Agua"), row("c", "Gas")] },
  });
  expect(screen.getByText("Luz")).toBeTruthy();
  expect(screen.getByText("Gas")).toBeTruthy();
  expect(screen.getByText("3")).toBeTruthy();
});

test("offers to clear the filters only while filtered", async () => {
  const view = await render(PeriodMovements, { inputs: { rows: [], filtered: false } });
  expect(screen.queryByText("Limpiar filtros")).toBeNull();

  await view.rerender({ inputs: { rows: [], filtered: true } });
  expect(screen.getByText("Limpiar filtros")).toBeTruthy();
});

test("clears the filters on press", async () => {
  const clearFilters = vi.fn();
  await render(PeriodMovements, {
    inputs: { rows: [], filtered: true },
    on: { clearFilters },
  });
  await userEvent.setup().press(screen.getByRole("button", { name: "Limpiar filtros" }));
  expect(clearFilters).toHaveBeenCalledOnce();
});

test("shows the empty state with a zero count", async () => {
  await render(PeriodMovements, { inputs: { rows: [] } });
  expect(screen.getByText("Sin movimientos en este período")).toBeTruthy();
  expect(screen.getByText("0")).toBeTruthy();
});
