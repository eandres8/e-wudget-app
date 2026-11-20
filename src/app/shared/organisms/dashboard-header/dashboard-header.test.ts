import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { DashboardHeader } from "@src/app/shared/organisms/dashboard-header/dashboard-header.ts";

test("renders dashboard-header", async () => {
  const view = await render(DashboardHeader, {
    inputs: { name: "Andrés Gómez" },
  });
  expect(screen.getByText("Andrés Gómez")).toBeTruthy();
});
