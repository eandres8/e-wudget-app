# Proposal

## Why

Las migraciones de SQLite ya funcionan (versionadas con `user_version`, un paso por transacción), pero viven como un array único en `core/gateways/`, mezcladas con la capa de dominio y sin pruebas que demuestren que una instalación antigua sube de versión sin perder datos. Cada cambio de esquema futuro depende de la disciplina de no editar pasos ya publicados; hace falta una capa propia que lo haga explícito y verificable.

## What Changes

- Crear la capa `src/app/database/` y mover a ella `app.database.ts` y las migraciones desde `src/app/core/gateways/`.
- Partir el array de migraciones en un archivo por versión (`001-…` a `004-…`) con un índice que las exporta en orden.
- Añadir pruebas de upgrade: crear la base en cada versión histórica con datos sembrados, migrar a la última y verificar que los datos sobreviven.
- Añadir pruebas de integridad de la lista: versiones estrictamente crecientes, sin huecos y empezando en 1.
- Actualizar los imports (`StorageService` y las pruebas de repositorios) y documentar la carpeta nueva en `AGENTS.md`.
- Sin cambios al motor (`@ng-native/expo/database`), al esquema resultante ni a las migraciones ya publicadas: su SQL se traslada tal cual.

## Capabilities

### New Capabilities
- `database-schema-migrations`: garantía de que la base local se actualiza de cualquier versión anterior a la actual, en orden, sin perder datos ni reaplicar pasos.

### Modified Capabilities

## Impact

- Código: `src/app/core/gateways/app.database.ts` y `migrations.ts` (se mueven), `src/app/core/services/storage.service.ts` y cinco pruebas de repositorios (imports).
- Documentación: sección de carpetas de `AGENTS.md`.
- Sin dependencias nuevas; sin cambios para el usuario ni para bases ya instaladas.
- Fuera de alcance: respaldo previo a migrar, guardas por hash de migraciones publicadas, nuevas tablas o columnas.
