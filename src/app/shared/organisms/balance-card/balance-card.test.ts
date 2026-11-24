import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { BalanceCard } from "@src/app/shared/organisms/balance-card/balance-card.ts";

test("renders balance-card", async () => {
  const view = await render(BalanceCard, {
    inputs: {
      total: "$4.850.200",
      income: "+$6.200.000",
      expense: "-$1.349.800",
    },
  });
  expect(screen.getByText("$4.850.200")).toBeTruthy();
  expect(screen.getByText("+$6.200.000")).toBeTruthy();
  expect(screen.getByText("-$1.349.800")).toBeTruthy();
});
