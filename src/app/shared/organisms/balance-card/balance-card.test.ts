import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { BalanceCard } from "@src/app/shared/organisms/balance-card/balance-card.ts";

const inputs = {
  net: "$3.467.600",
  income: "+$4.550.000",
  expense: "-$1.082.400",
  month: "Noviembre",
  period: "Noviembre 2026",
};

test("shows the net of the month under its label, with the period", async () => {
  await render(BalanceCard, { inputs });
  expect(screen.getByText("Balance de Noviembre")).toBeTruthy();
  expect(screen.getByText("$3.467.600")).toBeTruthy();
  expect(screen.getByText("Noviembre 2026")).toBeTruthy();
});

test("shows the income and the expenses of the period", async () => {
  await render(BalanceCard, { inputs });
  expect(screen.getByText("+$4.550.000")).toBeTruthy();
  expect(screen.getByText("-$1.082.400")).toBeTruthy();
});

test("a negative net keeps its sign", async () => {
  await render(BalanceCard, { inputs: { ...inputs, net: "-$200.000" } });
  expect(screen.getByText("-$200.000")).toBeTruthy();
});
