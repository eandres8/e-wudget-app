# Design

## Context

El motor de `@ng-native/expo/database` ya resuelve el versionado: lee `PRAGMA user_version`, salta los pasos con `to <= version` y ejecuta cada `up` junto con `PRAGMA user_version = to` dentro de una transacción. `onOpen` fija `foreign_keys` y `journal_mode` fuera de transacción. Hoy `core/gateways/app.database.ts` instancia la base y `core/gateways/migrations.ts` guarda las cuatro migraciones en un array. Las pruebas usan `openDatabasesWith(() => memoryDatabase())` para correr sin simulador. Ver proposal.md para la motivación.

## Goals / Non-Goals

**Goals:**
- Una carpeta `src/app/database/` dueña de la apertura y la evolución del esquema.
- Un archivo por migración, con SQL idéntico al publicado.
- Pruebas que simulen instalaciones antiguas y comprueben la conservación de datos.

**Non-Goals:**
- Cambiar el motor, el esquema final o el orden de las migraciones.
- Respaldo previo a migrar o detección por hash de pasos editados.
- Mover repositorios o servicios; solo cambia de dónde importan la base.

## Decisions

**Ubicación `src/app/database/` fuera de `core/`.** Las migraciones son infraestructura de persistencia, no dominio; así `core` no mantiene detalles de esquema. Alternativa: seguir en `core/gateways/`, descartada por petición explícita y por claridad de capas. Se actualiza `AGENTS.md` para documentar la carpeta.

**Un archivo por migración, numerado (`001-initial-schema.ts` …), con `migrations/index.ts` que las ordena.** Hace visible en el repo el principio "un paso publicado no se edita" y da diffs limpios. Alternativa: un array único, descartada por escalar mal. El índice declara el orden explícitamente en vez de depender del sistema de archivos.

**El SQL se mueve sin modificarse.** Cambiar texto de un paso ya aplicado en dispositivos solo afectaría instalaciones nuevas y divergiría los esquemas; se trasladan byte a byte.

**Pruebas de upgrade con una base en memoria sembrada por versión.** Para cada versión histórica N (1, 2, 3) la prueba abre `memoryDatabase()`, aplica manualmente las migraciones hasta N (reutilizando los pasos del índice), inserta datos representativos en el esquema de esa versión, y luego abre `appDatabase` sobre esa misma base para migrar a la última. Verifica filas, vínculo movimiento-grupo y versión final. Se usa el propio índice para armar el estado histórico en lugar de copiar SQL antiguo, porque los pasos son inmutables. Un caso adicional fuerza un `up` que falla (migración de prueba) para comprobar el rollback y la versión sin cambios.

**Pruebas de integridad de la lista.** Una prueba valida que `to` empieza en 1 y crece de uno en uno.

## Risks / Trade-offs

[`memoryDatabase()` puede no reproducir cada detalle de SQLite nativo, como `RENAME COLUMN` o transacciones] → Las pruebas ya ejecutan los cuatro pasos sobre él; si un caso no se soporta, se documenta y se cubre con una verificación manual en simulador.

[Mover archivos rompe imports si se omite alguno] → `npm run typecheck` y `npm test` los detectan; se buscan todas las referencias a `core/gateways` antes de borrar.

[Sembrar la versión N reutilizando los pasos del índice acopla la prueba al código que verifica] → Los pasos son inmutables por regla; si alguien edita uno, la prueba de datos del paso siguiente lo delata.

[No hay protección contra editar una migración publicada] → Fuera de alcance; queda como mejora futura (hash o snapshot).
