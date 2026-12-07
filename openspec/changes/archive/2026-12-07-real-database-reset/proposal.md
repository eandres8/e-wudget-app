# Proposal

## Why

En Ajustes > Datos, "Eliminar archivo SQLite" es hoy una simulación: el usuario confirma y no se borra nada. Como la base ya se versiona con migraciones, se puede reconstruir desde cero de forma segura. Esto permite ofrecer un reinicio real que deja la app como recién instalada y vuelve a la configuración inicial. Al tratarse de una acción irreversible, necesita una confirmación más fuerte que un "Sí, eliminar".

## What Changes

- **BREAKING (comportamiento)**: confirmar "Eliminar archivo SQLite" pasa a borrar de verdad el archivo `ewudget.db` del dispositivo. Al reabrir la base, las migraciones se aplican desde la versión 0, así que se pierden todos los grupos, servicios y movimientos.
- La confirmación deja el bottom-sheet y pasa a un modal al estilo de GitHub. El usuario tiene que escribir el nombre exacto de la base (`ewudget.db`) para que se active el botón de eliminar. El modal muestra un estado de progreso mientras se borra y un error si el borrado falla.
- Después de un reinicio correcto, la app sale de las pestañas y muestra la configuración inicial, igual que en una instalación nueva. Al terminarla, entra por Inicio.
- Ningún dato anterior sobrevive en memoria: se descartan las cachés de grupos, servicios y perfil, y la sesión del dashboard (periodo, filtro y límite del primer movimiento).
- Queda escrita en una spec la configuración inicial que ya existe (dos pasos: grupos y servicios; agregar elementos propios; validación de al menos un grupo). También queda escrito que se muestra siempre que la base no tenga la configuración hecha y que no se puede omitir. Se descarta el enlace "Omitir" del diseño `resources/config-started.html`.

## Capabilities

### New Capabilities
- `initial-setup`: la configuración inicial de primer uso. Cuándo se muestra (base nueva o reiniciada), sus pasos, sus validaciones, que no se puede omitir y qué pasa al completarla.

### Modified Capabilities
- `database-settings`: el requisito "Eliminación simulada de la base de datos" se sustituye por una eliminación real con confirmación escrita, que reinicia la base y vuelve a la configuración inicial.

## Impact

- **Dominio (`src/app/core`)**: nuevo servicio `DatabaseResetService` (contrato, implementación con expo-sqlite e implementación en memoria para pruebas) que cierra la base, borra el archivo, la reabre y migra. Expone una señal de "generación" a la que se suscriben las cachés de `SqliteGroupRepository`, `SqliteServiceRepository` y `SqliteProfileRepository`.
- **Base de datos**: usa `appDatabase.close()` de `@ng-native/expo/database` y `deleteDatabaseAsync` de `expo-sqlite`. No hay migraciones nuevas ni cambios de esquema.
- **UI**: `SettingsViewModel` y `settings.page.html` (modal de confirmación en lugar del bottom-sheet). `StartupViewModel` vuelve a `'onboarding'` cuando cambia la generación y navega a `/inicio` al completarla. `DashboardSessionViewModel` se restablece.
- **Componentes**: `confirm-dialog` (organismo) recibe un `confirmationText` opcional, un estado `busy` y un `error`. Sin esos inputs se comporta como hoy y lo sigue usando el borrado de préstamos.
- **Wiring**: binding de la implementación Expo en `src/main.ts` y de la implementación de prueba en los providers de test, como ya se hace con `SplashService`.
- **Pruebas**: servicio de reinicio, invalidación de cachés, transición de arranque, modal con texto escrito y flujo de Ajustes.
