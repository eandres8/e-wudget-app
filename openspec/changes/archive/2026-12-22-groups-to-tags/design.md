# Design

## Context

Hoy `Movement` guarda `group: string` (el nombre) y la tabla `movement.group_name` lo repite como texto. El grupo sale del catálogo `movement_group` (`GroupRepository`), con un grupo del sistema fuera del catálogo (`LOAN_GROUP`, "Préstamo") que solo asigna `LoanService.pay`. Renombrar un grupo reescribe los movimientos en una transacción, y el filtro compara `group_name = ?`. Ver proposal.md para la motivación y el alcance.

Las migraciones 005 a 008 no mencionan grupos, así que el rastro del concepto en el esquema está en 001 (`place`) y 004 (renombre a grupo).

## Goals / Non-Goals

**Goals:**
- Etiquetas 0..3 por movimiento, referenciadas por id, de modo que renombrar o borrar una etiqueta no reescriba movimientos.
- Etiquetas del sistema como parte normal del catálogo, no como caso especial fuera de él.
- Que registrar, listar, filtrar y resumir sigan en una sola lectura por período, sin duplicar filas ni sumas.

**Non-Goals:**
- Editar las etiquetas de un movimiento ya registrado: hoy no existe edición de movimientos y no se agrega aquí.
- Generar movimientos desde tarjetas de crédito. "Tarjeta de Crédito" existe como etiqueta del sistema, pero ningún flujo la asigna todavía.
- Filtro con coincidencia en todas las etiquetas (AND).

## Decisions

### 1. `Tag` como value object y el movimiento guarda una lista
`Group` pasa a `Tag(id, name, description, icon, isSystem)`. `Movement` guarda `tags: readonly Tag[]` en lugar de `group: string`. `Movement.register` valida las invariantes: como máximo 3 etiquetas (las del sistema cuentan) y sin repetidas. El límite vive en el dominio y no en el view model, para que ningún flujo lo eluda; el formulario solo lo refleja deshabilitando chips.

*Alternativa:* guardar solo ids en el movimiento y resolver los nombres en la UI. Se descarta porque obliga a cada pantalla a cruzar con el catálogo, y un movimiento de una etiqueta borrada quedaría con referencias colgantes.

### 2. Esquema por referencia: `movement_tag` y `movement_tag_link`
```
movement_tag        (id PK, name, description, icon, is_system INTEGER DEFAULT 0)
movement_tag_link   (movement_id, tag_id, position, PK (movement_id, tag_id))
```
`position` conserva el orden en que el usuario las marcó. Se declaran claves foráneas con `ON DELETE CASCADE`, pero **no se confía en ellas**: no se verificó que SQLite tenga `PRAGMA foreign_keys` activo, así que el repositorio borra los vínculos de forma explícita dentro de la misma transacción.

*Alternativa:* una columna JSON con los ids en `movement`. Es más simple de escribir, pero no permite filtrar con un índice ni garantiza integridad, y borrar una etiqueta obligaría a reescribir movimientos.

### 3. Editar la migración 004 (excepción única) en lugar de añadir la 009
La app no está publicada ni instalada, y la regla de AGENTS.md existe para proteger instalaciones reales. La 004 se renombra a `004-places-to-tags.ts` (sigue siendo `to: 4`) y:
1. renombra `place` a `movement_tag` y le agrega `is_system`;
2. crea `movement_tag_link` y la llena desde `movement.place`, enlazando por id o por nombre, porque en versiones antiguas el movimiento guardaba el id del lugar y después el nombre;
3. quita `movement.place`;
4. siembra las tres etiquetas del sistema con ids fijos: `system-loan`, `system-card` y `system-installment`.

Las 005 a 008 no cambian, y los tests de upgrade desde las versiones 1, 2 y 3 de `migrations.test.ts` se reescriben. Los escenarios que parten de la versión 4 en adelante pierden sentido, porque esa versión ya no existe como estado previo. Se evita una 009 que dejaría la cadena `place → group → tag` en una base que nadie tiene instalada.

*Alternativa:* añadir la 009. Es la regla general y la opción segura si alguien ya probó la app con datos, pero deja historia innecesaria. Se descarta por decisión explícita.

### 4. Las etiquetas del sistema viven en el catálogo, sembradas por la migración
Al ser filas de `movement_tag` con `is_system = 1`, el filtro, el conteo y la asignación usan una sola vía. Se siembran en la migración y no en el onboarding, así sobreviven a un reinicio de la base sin que el flujo de configuración lo recuerde. `TagRepository.update` y `remove` actúan solo sobre `is_system = 0`; `CatalogService` además rechaza esos ids y los nombres reservados con un mensaje claro. Los ids fijos se exportan como constantes (`LOAN_TAG`, `CARD_TAG`, `INSTALLMENT_TAG`) en el lugar de `LOAN_GROUP`, y `isReservedGroupName` pasa a `isReservedTagName` sobre las tres.

### 5. Lectura y filtrado sin duplicar filas
`inPeriod` lee los movimientos y, en una segunda consulta, los vínculos de esos ids unidos a `movement_tag`, y el repositorio arma las entidades. El filtro por etiquetas usa `EXISTS (SELECT 1 FROM movement_tag_link l WHERE l.movement_id = movement.id AND l.tag_id IN (…))`, con lo que un movimiento con dos etiquetas elegidas se cuenta una sola vez en la lista y en `SUM` de `summary`. Un `JOIN` directo duplicaría filas y sumas.

`MovementFilter` pasa de `group: string` a `tagIds: readonly string[]`: vacío significa todas, y el badge cuenta las etiquetas como un único filtro.

### 6. Escritura atómica de movimiento y etiquetas
`movementInsert` pasa a devolver una lista de sentencias (el `INSERT` del movimiento más un `INSERT` por vínculo) que `add` ejecuta con `storage.transaction`. `LoanRepository.recordPayment` reutiliza las mismas sentencias dentro de su transacción de préstamo, así que el pago, el saldo y las etiquetas se guardan juntos o ninguno.

### 7. Catálogo y servicios
`GroupRepository`, `SqliteGroupRepository` y `MockGroupRepository` se renombran a `TagRepository` y viven en `core/repositories/tag/`. `update` deja de reescribir movimientos y pasa a ser un `UPDATE` simple. `remove` borra primero los vínculos y luego la etiqueta, en una transacción, y desaparece la regla de que no se puede borrar la última. `LedgerService.register` deja de exigir grupo y recibe `tags`, y `filterableGroups` pasa a devolver todas las etiquetas, con las del sistema incluidas. `LoanService.pay` registra con `[LOAN_TAG, INSTALLMENT_TAG]`.

Como los movimientos no se editan, la inmutabilidad de las etiquetas automáticas se cumple por construcción; no hay una regla extra que mantener.

### 8. Configuración inicial
`InitialSetup` renombra `groups` a `tags` y elimina la regla "al menos uno". `SqliteSetupRepository` inserta solo las etiquetas del usuario; las del sistema ya vienen de la migración. `groupPresets` pasa a `tagPresets` (Familia, Comida, Casa) y `customGroup` a `customTag`. El paso de etiquetas muestra, bajo las marcables, una sección de solo lectura con las tres del sistema y una nota. El resto del onboarding no cambia.

### 9. UI
El formulario de registro necesita una selección múltiple con tope; la selección de opción única que usa hoy para grupos no sirve. Se crea una molécula de selección múltiple en `shared/molecules` y el panel de filtros la reutiliza. La fila de movimiento muestra las etiquetas donde mostraba el grupo. En Ajustes, la sección `groups` pasa a `tags` y las del sistema se listan sin acciones.

## Risks / Trade-offs

- [`ALTER TABLE … DROP COLUMN` puede no estar disponible en el SQLite embebido] → La migración se prueba con `migrations.test.ts` contra la versión real. Si falla, se reconstruye `movement` con la tabla temporal y se copian los datos, antes de que 005 le añada columnas.
- [Una base de desarrollo en versión 4 o superior no ejecuta la 004 editada y queda con `group_name` y sin `movement_tag`] → Se documenta en el plan de migración: borrar la base o reinstalar. El arranque tras una base antigua fallaría, no corrompería datos.
- [Los escenarios de las specs conservan nombres con "grupo" o "lugar" (por ejemplo "Lugares reales")] → El validador compara escenarios por nombre dentro de un requisito modificado, así que no pueden renombrarse. Se limpian los nombres en una pasada aparte, después de archivar.
- [El tope de 3 cuenta las etiquetas del sistema, y "Tarjeta de Crédito" más "Cuota" ya ocuparán 2 cuando existan movimientos de tarjeta] → Esos movimientos son automáticos e inmutables, así que el tope no afecta al usuario. Si algún día se permite etiquetarlos, habrá que revisar la regla.
- [Dos consultas por lectura en lugar de una] → Son la lista y los vínculos de esos ids, acotadas al período; el costo es despreciable frente a los duplicados que traería un `JOIN`.

## Migration Plan

1. Reescribir 004 y sus tests, y actualizar `index.ts`.
2. Antes de probar, borrar la base de los simuladores y dispositivos de desarrollo.
3. Tras archivar el change, ajustar el `## Purpose` de las specs principales que aún dicen "grupos" o "lugar" (`initial-setup`, `dashboard-movement-filters` y `database-settings`), porque un delta no los modifica.

No hay rollback: la app no está publicada, y revertir es volver al commit anterior y borrar la base.

## Open Questions

- Íconos y descripciones de las tres etiquetas del sistema y de los presets (se proponen en la implementación y no cambian ningún comportamiento).
- Texto exacto de la nota del onboarding sobre las etiquetas del sistema.
