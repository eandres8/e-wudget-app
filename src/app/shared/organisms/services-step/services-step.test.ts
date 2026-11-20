import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { ServicesStep } from "@src/app/shared/organisms/services-step/services-step.ts";

test("renders services-step", async () => {
  const view = await render(ServicesStep, {
    inputs: { services: [], selectedIds: new Set<string>() },
  });
  expect(view).toBeTruthy();
});
