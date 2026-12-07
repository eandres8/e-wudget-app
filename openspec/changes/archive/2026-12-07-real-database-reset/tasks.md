# Tasks

## 1. Acceso a la base con reinicio seguro

- [x] 1.1 Exportar `DATABASE_NAME = 'ewudget.db'` desde `src/app/database/app.database.ts` y usarla en `appDatabase` y en `SqliteDatabaseInfoRepository`. Verificar con `npm run typecheck` y con `sqlite-database-info.repository.test.ts` en verde.
- [x] 1.2 Agregar `StorageService.recreate(remove)`: cerrar `appDatabase`, ejecutar `remove`, volver a `ready()` en un `finally` y responder con `Result`. Mantener una promesa `pending` que `all`, `first`, `run` y `transaction` esperan. Verificar con una prueba nueva en `storage.service.test.ts` (con `openDatabasesWith(() => memoryDatabase())`): tras `recreate` la tabla `movement_group` está vacía y `user_version` es la vigente; una consulta lanzada durante `recreate` termina después y ve la base nueva; si `remove` falla, el `Result` es fallido y la base sigue respondiendo.

## 2. Puerto de borrado de archivo y generación

- [x] 2.1 Crear `core/services/database-file/` con `DatabaseFileService` (abstracto, `remove(name): Promise<Result<void>>`), `ExpoDatabaseFileService` (`deleteDatabaseAsync`, errores capturados en `Result`) y `NoopDatabaseFileService`. Enlazar Expo en `src/main.ts` y Noop en `provideCoreMocks()`, junto a `SplashService`. Verificar con `npm run typecheck` y con una prueba de que `NoopDatabaseFileService.remove` responde `ok`.
- [x] 2.2 Crear `DatabaseGeneration` (`value: Signal<number>`, `bump()`) en `core/services/` y agregarlo a la lista `services` de `core.providers.ts`. Verificar con una prueba unitaria: `bump()` incrementa `value()`.
- [x] 2.3 Crear `DatabaseResetService.reset(): Promise<Result<void>>`, que llama a `storage.recreate(() => files.remove(DATABASE_NAME))` y a `generation.bump()` solo si todo sale bien. Agregarlo a `services`. Verificar con `database-reset.service.test.ts`: un reinicio correcto vacía los datos e incrementa la generación; con un `DatabaseFileService` que falla, el `Result` es fallido, la generación no cambia y los datos siguen.

## 3. Cachés y estado que se reinician con la generación

- [x] 3.1 En `SqliteGroupRepository`, `SqliteServiceRepository` y `SqliteProfileRepository`, guardar la generación con la que se llenó la caché y descartarla si `DatabaseGeneration.value()` cambió. Verificar ampliando las pruebas de cada repositorio: tras insertar, leer, hacer `DatabaseResetService.reset()` y volver a leer, la lista sale vacía (o el perfil falla con "no profile").
- [x] 3.2 Convertir `selected`, `applied` y `oldest` de `DashboardSessionViewModel` en `linkedSignal` con la generación como `source`. Verificar con `dashboard-session.view-model.test.ts`: tras cambiar de periodo y aplicar un filtro, `bump()` deja el mes actual y `MovementFilter.none`.

## 4. Arranque: volver a la configuración inicial

- [x] 4.1 Convertir `StartupViewModel.state` en `linkedSignal` sobre la generación (`'loading'` al inicio, `'onboarding'` en cada reinicio) y hacer que `setupCompleted()` navegue a `/inicio` antes de pasar a `'ready'`. Verificar con un `startup.view-model.test.ts` nuevo: base sin configurar da `'onboarding'`; configurada da `'ready'`; tras `bump()` vuelve a `'onboarding'`; `setupCompleted()` llama a `navigateByUrl('/inicio')`.
- [x] 4.2 Ampliar `onboarding.page.test.ts`: no existe ningún texto ni rol con "Omitir" en el paso 1 ni en el paso 2 (requisito "La configuración no se puede omitir"). Verificar con `npm test`.

## 5. Modal de confirmación escrita

- [x] 5.1 Agregar a `TextField` los inputs `autoCapitalize` (por defecto `'sentences'`) y `autoCorrect` (por defecto `true`) y pasarlos al `text-input`. Verificar con una prueba del átomo de que los props llegan y de que los usos actuales no cambian.
- [x] 5.2 Agregar a `ConfirmDialog` los inputs opcionales `confirmationText`, `busy` y `error`: campo con la instrucción, botón desactivado hasta que el texto coincida exactamente (con `trim`), texto limpio al ocultarse y error con `role="alert"`. Actualizar el JSDoc `@example`. Verificar ampliando `confirm-dialog.test.ts`: "ewudget" y "EWUDGET.DB" dejan el botón desactivado; "ewudget.db" lo activa y emite `confirmed`; al reabrir el campo está vacío; `busy` bloquea los dos botones; sin `confirmationText` el comportamiento es el de antes (la prueba existente sigue en verde).

## 6. Ajustes: borrado real

- [x] 6.1 En `SettingsViewModel`, sustituir el borrado simulado: `confirmDatabaseDeletion()` pone `databaseRemovalBusy`, llama a `DatabaseResetService.reset()` y, si falla, muestra "No se pudo eliminar la base de datos. Intenta de nuevo." en `databaseRemovalError` sin cerrar el modal. Si ya está ocupado, no hace nada. `dismissDatabaseDeletion()` limpia el error.
- [x] 6.2 En `settings.page.html`, reemplazar el bottom-sheet "Eliminar base de datos" por `<confirm-dialog>` con `[confirmationText]="info.fileName"`, `busy`, `error` y la etiqueta "Eliminar". Importar `ConfirmDialog` en `SettingsPage` y quitar `BottomSheet` si deja de usarse (sigue haciendo falta para eliminar catálogos).
- [x] 6.3 Ampliar `settings.page.test.ts` según los escenarios de `database-settings`: texto incorrecto o correcto, cancelar sin borrar, un fallo del reinicio deja el modal con el error, una doble pulsación llama a `reset` una sola vez y una confirmación correcta incrementa la generación. Verificar con `npm test`.

## 7. Integración

- [x] 7.1 Ejecutar `npm test` y `npm run typecheck` completos, en verde.
- [ ] 7.2 En el simulador de iOS (`npm run ios`) y el emulador de Android: crear un grupo propio y un movimiento, borrar la base desde Ajustes > Datos escribiendo "ewudget.db" y comprobar que aparece el paso 1 solo con los grupos predefinidos. Completar la configuración y comprobar que entra por Inicio, sin movimientos, y que Ajustes > Datos muestra la versión de esquema vigente y los contadores nuevos. Comprobar que el teclado no tapa el campo del modal.

## Workflow follow-up

- Al archivar, actualizar el `## Purpose` de `openspec/specs/database-settings/spec.md`: ya no es cierto que la eliminación sea "simulada" (la contraseña sí sigue siéndolo).
- Archivar el change cuando se cumplan los requisitos de revisión del proyecto.
