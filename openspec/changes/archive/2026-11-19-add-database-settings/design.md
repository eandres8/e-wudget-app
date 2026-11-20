## Context

Ajustes (`settings.page` y `SettingsViewModel`) administra dos catálogos con un `segmented-toggle`, que admite 2 o 3 opciones. `StorageService` es la única entrada a SQLite y responde `Result`. Las tablas son `movement_group`, `monthly_service` y `movement`. No existe un conteo de movimientos. `expo-file-system` no es dependencia. La base de datos (`ewudget.db`) no está cifrada. Los requisitos están en `specs/database-settings/spec.md`.

## Goals / Non-Goals

**Goals:**
- Leer información real de la base de datos con las capas del proyecto (repositorio, servicio, view-model).
- Aislar lo simulado (contraseña y eliminar) para reemplazarlo por lo real sin tocar la vista.

**Non-Goals:**
- Cifrar la base de datos, persistir la contraseña o borrar la base de datos.
- Exportar o respaldar la base de datos.

## Decisions

- **Puerto `DatabaseInfoRepository`** en `core/repositories/database-info/`, con contrato, `sqlite-…` y `mock-…`, como el resto. Responde `Result<DatabaseInfo>`. Se prefirió a agregar `count()` en cada repositorio de catálogo: son tres consultas de lectura sobre una sola preocupación ("qué hay en el archivo") y evita acoplar los repositorios a una pantalla.
- **Tamaño por `PRAGMA page_count` × `PRAGMA page_size`**, vía `StorageService.first`. Es el tamaño lógico de la base de datos (con WAL puede diferir unos KB del archivo en disco). Se descartó `expo-file-system` para no agregar una dependencia nativa por un dato informativo.
- **Entidad `DatabaseInfo`** como value object en `core/entities`, con `fileName`, `sizeBytes`, los tres conteos y `schemaVersion`. La etiqueta de tamaño (KB/MB) es un getter del value object, testeable sin SQLite.
- **`DatabaseInfoService`** envuelve el repositorio. Sin caché: los contadores cambian con cada movimiento, así que se lee cada vez que se abre la pestaña.
- **Contraseña mock en `SettingsViewModel`**: `passwordEnabled` (signal), `passwordMode` (`'add' | 'change' | 'remove' | undefined`) y un error de validación. Solo exige contraseña nueva no vacía al agregar o modificar. Cuando exista cifrado real, se reemplaza por un servicio con la misma forma de acciones.
- **Eliminar mock**: `pendingDatabaseRemoval` (booleano) abre un `bottom-sheet`, igual que la eliminación de catálogo. Confirmar solo lo cierra.
- **Componentes**: organismos `database-info-card` y `password-panel` en `shared/organisms`, con `html` propio por superar las 10 líneas. Son presentacionales (inputs/outputs). Reutilizan `icon-badge`, `stat-item`, `button`, `text-field` y `bottom-sheet`.
- **Sección en el view-model**: `sectionId` pasa a `'groups' | 'services' | 'database'`, pero `database` no forma parte de `SECTIONS` (que describe formularios de catálogo). Se agrega su opción a `toggleOptions` y la vista alterna con `@if`. Así el modelo de catálogo no se contamina con una sección que no es CRUD.

## Risks / Trade-offs

- [El tamaño no coincide con el del archivo en disco] → Se presenta como "tamaño de la base de datos"; es informativo.
- [El usuario cree que la contraseña protege sus datos] → El indicador usa "Protegida" / "Sin contraseña" y no menciona cifrado; queda como deuda conocida hasta tener cifrado real.
- [La pestaña es el punto de entrada a un borrado destructivo futuro] → El sheet de confirmación ya existe y se reutilizará con el comportamiento real.
- [Estado de contraseña perdido al reiniciar] → Es un comportamiento acordado para el mock y está en la spec.
