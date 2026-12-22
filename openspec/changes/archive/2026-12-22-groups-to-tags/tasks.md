# Tasks

Cada grupo deja sus pruebas listas y en verde (`npm test` y `npm run typecheck`) antes de pasar al siguiente. Tras editar un `.html`, borrar `node_modules/.vitest-cache`.

## 1. Esquema: migración 004 editada

- [x] 1.1 Renombrar `004-places-to-groups.ts` a `004-places-to-tags.ts` (`to: 4`): `place` pasa a `movement_tag` con `is_system`, se crea `movement_tag_link` (PK compuesta, `position`), se enlazan los movimientos por id o nombre desde `movement.place`, se quita esa columna y se siembran `system-loan`, `system-card` y `system-installment`. Verificar con `migrations.test.ts`, que confirma la existencia de las tablas y las tres etiquetas del sistema.
- [x] 1.2 Actualizar `migrations/index.ts` con el nuevo nombre. Verificar que las versiones siguen siendo 1, 2, 3, … sin huecos.
- [x] 1.3 Reescribir los tests de upgrade de las versiones 1, 2 y 3 en `migrations.test.ts` (movimientos y etiquetas conservados, cada movimiento enlazado a la etiqueta de su lugar) y quitar los que parten de la versión 4 con `group_name`. Verificar que `migrations.test.ts` pasa, incluido el caso de `DROP COLUMN`; si no pasa, aplicar la reconstrucción de `movement` descrita en el diseño.
- [x] 1.4 Revisar que 005 a 008 siguen aplicándose sobre el esquema nuevo y que sus tests pasan sin cambios.

## 2. Dominio: entidad, modelo y repositorio de etiquetas

Usar el skill `domain-driven-design` para modelar `Tag`, `Movement` y el filtro.

- [x] 2.1 Crear `core/entities/tag.ts` (`Tag` con `isSystem`, `Tag.create` que rechaza nombre vacío) y su test; eliminar `group.ts`. Verificar con `tag.test.ts`.
- [x] 2.2 Definir en `core/constants` las etiquetas del sistema (`LOAN_TAG`, `CARD_TAG`, `INSTALLMENT_TAG`), `isReservedTagName` (sin distinguir mayúsculas ni tildes) y `MAX_MOVEMENT_TAGS = 3`, y retirar `LOAN_GROUP`/`isReservedGroupName` de `loan-payment.ts`. Verificar con tests de nombre reservado ("prestamos", "Tarjeta de credito", "CUOTA").
- [x] 2.3 Cambiar `Movement` a `tags: readonly Tag[]` y hacer que `register` rechace más de 3 etiquetas y las repetidas. Verificar con `movement.test.ts` para 0, 3 y 4 etiquetas, y un duplicado.
- [x] 2.4 Cambiar `MovementFilter` a `tagIds` (`withTags`, y `activeCount` que cuenta las etiquetas como un solo filtro). Verificar con `movement-filter.test.ts` (sin etiquetas, una, varias con coincidencia en cualquiera, y el badge).
- [x] 2.5 Crear `tag.model.ts` y adaptar `movement.model.ts`: `movementInsert` devuelve la lista de sentencias (movimiento más vínculos con su `position`). Verificar con un test del mapeo y de las sentencias generadas.
- [x] 2.6 Renombrar `core/repositories/group` a `core/repositories/tag` con `TagRepository`, `SqliteTagRepository` y `MockTagRepository`: `update` sin reescribir movimientos, `remove` transaccional que borra vínculos primero, y ambos limitados a `is_system = 0`. Verificar con `sqlite-tag.repository.test.ts` (alta, renombre que se refleja en los movimientos, borrado que los conserva, y que una etiqueta del sistema no se edita ni se borra).
- [x] 2.7 Adaptar `SqliteMovementRepository`: `inPeriod` carga los vínculos en una segunda consulta, y el filtro y `summary` usan `EXISTS`. Verificar con `sqlite-repositories.test.ts` que un movimiento con dos etiquetas elegidas aparece y suma una sola vez.
- [x] 2.8 Actualizar `MockMovementRepository`, `core.providers.ts` y el repositorio de información de la base (`database-info`), que cuenta solo las etiquetas del usuario. Verificar con sus tests.

## 3. Servicios

- [x] 3.1 Adaptar `CatalogService`: `tags()`, `saveTag` (nombre reservado, vacío) y `removeTag` sin la regla de la última, rechazando ids del sistema. Verificar con `catalog.service.test.ts`.
- [x] 3.2 Adaptar `LedgerService`: `register` recibe `tags` y no exige ninguna, y `filterableTags` devuelve todas, incluidas las del sistema. Verificar con `ledger.service.test.ts`: sin etiquetas, con tres, con cuatro, y la lista filtrable.
- [x] 3.3 Adaptar `LoanService.pay` para registrar con `[LOAN_TAG, INSTALLMENT_TAG]` y hacer que `recordPayment` guarde las etiquetas dentro de su transacción. Verificar con `loan.service.test.ts` y `sqlite-loan.repository.test.ts` (pago con las dos etiquetas, y un fallo que no deja vínculos huérfanos).
- [x] 3.4 Adaptar `InitialSetup` (`tags`, sin mínimo) y `SetupService`/`SqliteSetupRepository` (insertan solo las del usuario), con `tagPresets` (Familia, Comida, Casa), `customTag` y `tagIcons` en lugar de `groupPresets`, `customGroup` y `groupIcons`. Verificar con `initial-setup.test.ts` y `sqlite-setup.repository.test.ts`, incluyendo el caso sin etiquetas.
- [x] 3.5 Verificar que `database-reset.service.test.ts` y `storage.service.test.ts` pasan y que una base reiniciada vuelve a tener las tres etiquetas del sistema.

## 4. UI: componentes compartidos

Usar el skill `atomic-design-fundamentals`. Cada componente va en su carpeta con `.ts`, `.test.ts` y `.html` si el template pasa de 10 líneas, y su selector sin el prefijo `app-`.

- [x] 4.1 Crear una molécula de selección múltiple con tope (`tag-picker`) sobre el átomo `chip` o la molécula `choice-chip`: marca y desmarca, deshabilita los no marcados al llegar al máximo y muestra el aviso del límite. Verificar con su test (marcar tres, intentar la cuarta, liberar un cupo).
- [x] 4.2 Adaptar `movement-form` para usar `tag-picker` en lugar de la elección de grupo, sin exigir etiqueta ni mostrar las del sistema. Verificar con su test.
- [x] 4.3 Adaptar `movement-filters` a selección múltiple de etiquetas con "Todas" implícito, y `period-movements` y `movement-item` para mostrar las etiquetas en lugar del grupo, y sin etiquetas sin errores. Verificar con sus tests.
- [x] 4.4 Renombrar `groups-step` a `tags-step` (textos "Etiquetas", "¿Otra etiqueta?", sin mínimo) con la sección de solo lectura de las tres etiquetas del sistema y su nota. Verificar con su test: no hay casillas ni acciones en las del sistema.
- [x] 4.5 Adaptar `catalog-list`, `catalog-row` y `catalog-form` para listar las etiquetas del sistema sin acciones de editar o borrar. Verificar con sus tests.

## 5. UI: pantallas y view models

- [x] 5.1 Adaptar `settings.view-model.ts` y la página de Ajustes: la sección `groups` pasa a `tags` ("Etiquetas"), usa el catálogo nuevo y ya no impide borrar la última. Verificar con `settings.page.test.ts`.
- [x] 5.2 Adaptar `onboarding.view-model.ts`, la página y los botones "Continuar a Etiquetas" y "Volver a Etiquetas". Verificar con `onboarding.view-model.test.ts` y `onboarding.page.test.ts`: se avanza sin etiquetas, un nombre reservado no se agrega y las del sistema se muestran informativas.
- [x] 5.3 Adaptar `register-movement.view-model.ts` (`tagIds` con el máximo, sin selección por defecto) y `dashboard.view-model.ts`/`filters.view-model.ts` (selección múltiple y borrador). Verificar con `filters.view-model.test.ts`, `dashboard-session.view-model.test.ts` y `dashboard.page.test.ts`.
- [x] 5.4 Verificar que `startup.view-model.test.ts` y el flujo de reinicio de base vuelven al paso 1 con solo las etiquetas predefinidas.
- [x] 5.5 Mostrar el conteo de etiquetas del usuario en la tarjeta de información de datos. Verificar con el test de `database-info-card` y de la página de Ajustes.

## 6. Limpieza e integración

- [x] 6.1 Buscar con `grep -rniE "group|grupo|lugar|place"` en `src` los restos del concepto, y resolver o justificar cada uno. Verificar que solo quedan los de los nombres de escenario heredados y las notas históricas.
- [x] 6.2 Ejecutar `npm run typecheck` y `npm test` completos, y borrar `node_modules/.vitest-cache` antes. Verificar que ambos terminan en verde.
- [x] 6.3 Probar en el simulador con la base borrada: onboarding sin etiquetas, registrar un movimiento con 0, 1 y 3 etiquetas, intentar la cuarta, pagar una cuota de préstamo y ver sus dos etiquetas, filtrar por una y por varias, renombrar y borrar una etiqueta propia. Verificar cada paso contra los escenarios de `specs/`.

## Workflow follow-up

- Archivar el change cuando se cumpla la revisión del proyecto.
- Tras archivar, ajustar el `## Purpose` de las specs principales `initial-setup`, `dashboard-movement-filters` y `database-settings` (aún dicen "grupos" o "lugar") y limpiar los nombres de escenario heredados.
