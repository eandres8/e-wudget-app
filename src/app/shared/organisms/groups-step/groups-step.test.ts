import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { Group } from "@src/app/core/entities/group.ts";
import { GroupsStep } from "@src/app/shared/organisms/groups-step/groups-step.ts";

test("renders groups-step", async () => {
  const view = await render(GroupsStep, {
    inputs: {
      groups: [new Group("home", "Mi Casa", "Residencia", "home")],
      selectedIds: new Set<string>(),
    },
  });
  expect(screen.getByText("Mi Casa")).toBeTruthy();
});
