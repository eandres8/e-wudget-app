import { expect, test } from "vitest";
import { render, screen } from "@ng-native/testing";
import { systemTags } from "@src/app/core/constants/system-tags.ts";
import { Tag } from "@src/app/core/entities/tag.ts";
import { TagsStep } from "@src/app/shared/organisms/tags-step/tags-step.ts";

const tags = [new Tag("casa", "Casa", "Gastos del hogar", "home")];

test("renders tags-step with the tags to pick and the question to add one", async () => {
  await render(TagsStep, { inputs: { tags, selectedIds: new Set<string>() } });

  expect(screen.getByText("Etiquetas")).toBeTruthy();
  expect(screen.getByText("Casa")).toBeTruthy();
  expect(screen.getByText("¿Otra etiqueta?")).toBeTruthy();
});

test("shows the system tags with their note, and nothing to tick or edit", async () => {
  await render(TagsStep, { inputs: { tags, systemTags, selectedIds: new Set<string>() } });

  for (const name of ["Préstamos", "Tarjeta de Crédito", "Cuota"]) {
    expect(screen.getByText(name)).toBeTruthy();
    expect(screen.queryByRole("checkbox", { name })).toBeNull();
    expect(screen.queryByRole("button", { name: `Editar ${name}` })).toBeNull();
    expect(screen.queryByRole("button", { name: `Eliminar ${name}` })).toBeNull();
  }
  expect(screen.getByText("Etiquetas del sistema")).toBeTruthy();
  expect(screen.getByText(/se asignan solas/)).toBeTruthy();
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
});

test("without system tags there is no system section", async () => {
  await render(TagsStep, { inputs: { tags, selectedIds: new Set<string>() } });
  expect(screen.queryByText("Etiquetas del sistema")).toBeNull();
});
