import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { RecentMovements } from "@src/app/shared/organisms/recent-movements/recent-movements.ts";

test("renders recent-movements", async () => {
  const view = await render(RecentMovements, { inputs: { rows: [] } });
  expect(view).toBeTruthy();
});
