# Proposal

## Why

Hoy cada movimiento pertenece a **un** grupo obligatorio ("Mi Casa", "Apto Arrendado"). Eso obliga a decidir un contenedor al registrar y choca con metodologías de ahorro o presupuesto, donde un mismo gasto puede ser a la vez "Comida", "Familia" y "Casa". Las etiquetas (tags) simplifican el registro: se marcan en un toque, son opcionales y se combinan.

## What Changes

- El **grupo** pasa a ser una **etiqueta**: un movimiento tiene de 0 a 3 etiquetas, guardadas en el propio movimiento por referencia (id), no por nombre.
- Configuración: la sección "Grupos" pasa a llamarse **"Etiquetas"**. Se conserva el mismo CRUD (agregar, editar, borrar), ahora sobre etiquetas.
- Registrar un movimiento ya no exige grupo: las etiquetas son opcionales, con un máximo de 3.
- Aparecen **etiquetas del sistema**: "Préstamos", "Tarjeta de Crédito" y "Cuota". Siempre existen, no se pueden editar, borrar ni crear con ese nombre, y se asignan solas a los movimientos reservados. El pago de una cuota de préstamo recibe "Préstamos" y "Cuota". "Tarjeta de Crédito" queda reservada para movimientos de tarjeta, que hoy no generan movimientos.
- Etiquetas de uso libre predefinidas: "Familia", "Comida" y "Casa".
- Onboarding: conserva su forma actual (chips marcables y campo para agregar uno propio) pero ofrece etiquetas, y muestra además las etiquetas del sistema como informativas, no editables. Ya no exige elegir al menos una.
- Filtro del dashboard: el filtro "lugar" pasa a "etiquetas", con selección múltiple; un movimiento cumple si tiene **cualquiera** de las elegidas.
- Esquema: se **edita la migración 004** (excepción única: la app no está publicada ni instalada). `place` pasa directo a `movement_tag`, se crea la tabla de unión `movement_tag_link` y desaparece `movement.group_name`. Las migraciones 005-008 no se tocan.
- **BREAKING**: se elimina el concepto de grupo en dominio, repositorio, servicios y UI. Una base de desarrollo en versión 4 o superior no se actualiza: hay que borrarla y reinstalar.

## Capabilities

### New Capabilities
- `movement-tags`: el catálogo de etiquetas (usuario y sistema), su administración en Configuración, la asignación a movimientos con máximo de 3 y la persistencia por referencia.

### Modified Capabilities
- `initial-setup`: el paso de grupos pasa a etiquetas, sin mínimo obligatorio, e informa de las etiquetas del sistema.
- `database-settings`: la sección "Grupos" pasa a "Etiquetas" y la tarjeta de datos cuenta etiquetas.
- `loan-lifecycle`: el grupo reservado "Préstamo" pasa a etiquetas del sistema asignadas al pago de cuotas.
- `dashboard-movement-filters`: el filtro por lugar pasa a filtro por etiquetas, múltiple y con coincidencia en cualquiera.
- `database-schema-migrations`: el escenario de renombre de lugares pasa a conservar movimientos y etiquetas.

## Impact

- **Dominio** (`src/app/core`): `Group` pasa a `Tag`; `Movement` guarda una lista de etiquetas en lugar de `group`; `MovementFilter` filtra por ids de etiquetas; `LOAN_GROUP` y `isReservedGroupName` pasan a etiquetas del sistema; `GroupRepository`/`SqliteGroupRepository`, `CatalogService`, `LedgerService`, `LoanService` y `SetupService`/`SqliteSetupRepository` se adaptan.
- **Base de datos**: migración 004 reescrita, nueva tabla `movement_tag_link`, siembra de las tres etiquetas del sistema, y reescritura de los tests de upgrade (versiones 1 a 3) en `migrations.test.ts`.
- **UI**: Configuración, onboarding, formulario de registro del dashboard y panel de filtros; las filas de movimiento muestran etiquetas en lugar del grupo.
- **Tests**: los de repositorios, servicios, view models y páginas que mencionan grupos.
- Sin dependencias nuevas.
