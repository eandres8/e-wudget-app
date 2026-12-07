# Design

## Context

Ver `proposal.md` (Why). Estado actual que condiciona el enfoque:

- `appDatabase` (`src/app/database/app.database.ts`) es un `Database` de `@ng-native/expo/database`. `ready()` abre y migra en la primera llamada y devuelve la misma promesa después. `close()` libera la conexión y deja que la siguiente llamada a `ready()` la reabra desde cero, aplicando de nuevo todas las migraciones si el archivo ya no existe.
- `StorageService` es el único punto de acceso a `appDatabase`. Cada consulta hace `await appDatabase.ready()`.
- `expo-sqlite` 58 expone `deleteDatabaseAsync(name)`. En las pruebas, `openDatabasesWith(() => memoryDatabase())` entrega una base en memoria **nueva en cada apertura**, así que cerrar y reabrir ya simula un archivo borrado.
- `SqliteGroupRepository`, `SqliteServiceRepository` y `SqliteProfileRepository` guardan caché en campos privados y viven en el injector raíz (`provideCore`). `SqliteSetupRepository.complete()` inserta grupos y servicios con `StorageService` directamente, sin pasar por esos repositorios, de modo que sus cachés nunca se enteran.
- `DashboardSessionViewModel` (`providedIn: 'root'`) guarda el periodo, el filtro y el límite del primer movimiento.
- `StartupViewModel` se provee en `App`. Su estado solo avanza (`loading → onboarding | ready | error`, y `onboarding → ready`). `App` monta `<native-stack-outlet>` únicamente en `ready`.
- El nombre `'ewudget.db'` aparece repetido en `app.database.ts` y en `sqlite-database-info.repository.ts`.

## Goals / Non-Goals

**Goals:**
- Que el reinicio no deje ninguna conexión, consulta ni caché apuntando a la base anterior.
- Que cada consumidor con estado se reinicie solo, reaccionando a un único hecho ("la base cambió"), sin que Ajustes tenga que conocerlos.
- Que se pueda probar entero en Vitest, sin módulos nativos.

**Non-Goals:**
- Respaldar o exportar los datos antes de borrar.
- Contraseña o cifrado reales (siguen simulados según la spec vigente).
- Reiniciar otros estados que no dependen de la base (tema, permisos).

## Decisions

### 1. Borrar el archivo y re-migrar, en lugar de vaciar tablas

Secuencia: `close()` → borrar `ewudget.db` (y sus `-wal`/`-shm`, que `deleteDatabaseAsync` elimina) → `ready()`, que aplica las migraciones 1..N.
*Alternativa descartada:* `DELETE FROM` por tabla. Conserva `user_version`, no pone a prueba las migraciones y obliga a recordar cada tabla nueva. Decisión tomada con el usuario en la exploración.

### 2. El ciclo cerrar-borrar-abrir vive en `StorageService`, bajo un candado

`StorageService` gana un método `recreate(remove: () => Promise<void>): Promise<Result<void>>`. Guarda una promesa `pending` mientras dura el ciclo, y `all`, `first`, `run` y `transaction` la esperan antes de llamar a `ready()`.
*Por qué:* `ready()` reabre la base si alguien la llama después de `close()`. Una consulta tardía (por ejemplo, del dashboard que sigue montado en otra pestaña) reabriría el archivo entre el cierre y el borrado, y el borrado fallaría o dejaría la conexión huérfana. Además, `StorageService` sigue siendo el único que importa `appDatabase`.
*Alternativa descartada:* que el servicio de reinicio llame a `appDatabase` directamente, porque abre una segunda puerta a la base sin candado.

### 3. El borrado del archivo es un puerto de plataforma, como `SplashService`

- `DatabaseFileService` (abstracto, en `core/services/database-file/`): `remove(name: string): Promise<Result<void>>`.
- `ExpoDatabaseFileService` usa `deleteDatabaseAsync` y se enlaza en `src/main.ts`.
- `NoopDatabaseFileService` no hace nada (en memoria basta con cerrar) y se enlaza en `provideCoreMocks()`.

*Por qué:* `expo-sqlite` carga un módulo nativo que las pruebas no pueden importar. Es el mismo motivo por el que `ExpoSplashService` se enlaza en `main.ts`.

### 4. Una señal de generación como único evento de reinicio

- `DatabaseGeneration` (en `core/services/`, dentro de la lista `services` de `provideCore`): `readonly value: Signal<number>` y `bump()`.
- `DatabaseResetService` (en `core/services/`) orquesta: `storage.recreate(() => files.remove(DATABASE_NAME))`. Si sale bien, llama a `generation.bump()`. Responde con `Result` y nunca lanza.
- Oyentes:
  - **Repositorios con caché**: guardan la generación con la que llenaron la caché (`cachedAt`) y la descartan en `all()`/`current()` si `generation.value()` cambió. Leer una señal fuera de un contexto reactivo es válido y evita `effect` en la capa de dominio.
  - **`DashboardSessionViewModel`**: `selected`, `applied` y `oldest` pasan a ser `linkedSignal` con la generación como `source`, así que vuelven a sus valores iniciales sin código imperativo.
  - **`StartupViewModel`**: `state` pasa a ser `linkedSignal({ source: generation, computation: (_, previous) => previous ? 'onboarding' : 'loading' })`. En el primer cálculo queda en `'loading'` y en cada reinicio pasa a `'onboarding'`. El resto de transiciones siguen haciendo `set()`.

*Alternativas descartadas:*
- Inyectar `StartupViewModel` desde `SettingsViewModel`. Funciona según el árbol de inyectores del outlet, pero acopla dos features y no resuelve las cachés.
- Un `InjectionToken` multi-provider de "limpiables". Es más desacoplado, pero un repositorio nuevo con caché puede olvidar registrarse en silencio.
- `effect()`. Corre de forma asíncrona y complica las pruebas, mientras que `linkedSignal` es síncrono.

### 5. Entrar por Inicio al terminar la configuración

`StartupViewModel.setupCompleted()` llama a `router.navigateByUrl('/inicio')` antes de pasar a `'ready'`. En el primer uso no hace nada visible (ya es la ruta por defecto). Tras un reinicio evita que el outlet se remonte en `/ajustes`.

### 6. Modal: extender `confirm-dialog`

Nuevos inputs opcionales en `ConfirmDialog`:
- `confirmationText`: si viene, dibuja un `text-field` con la instrucción "Escribe **ewudget.db** para confirmar" y desactiva el botón hasta que `typed().trim() === confirmationText()`.
- `busy`: desactiva los dos botones y muestra el estado de progreso en el de confirmar.
- `error`: muestra un texto con `accessibilityRole="alert"`.

El texto escrito es estado interno del organismo y se limpia cuando `visible` pasa a `false`. Sin los inputs nuevos, el diálogo se ve igual que hoy, y el borrado de préstamos no cambia.
`TextField` (átomo) gana `autoCapitalize` y `autoCorrect`, con valores por defecto que no cambian lo que existe. El diálogo los fija en `'none'` y `false`. Si no, iOS escribiría "Ewudget.db" y la comparación, que distingue mayúsculas, fallaría.
*Alternativa descartada:* un organismo `typed-confirm-dialog` nuevo, porque duplicaría el modal, el fondo, el botón atrás de Android y la accesibilidad.

### 7. Constante del nombre del archivo

`DATABASE_NAME = 'ewudget.db'` se exporta desde `app.database.ts` y la usan `appDatabase`, `SqliteDatabaseInfoRepository`, `DatabaseResetService` y la vista (a través del `DatabaseInfo.fileName` que ya recibe).

### Flujo

```
Ajustes: escribe "ewudget.db" -> Eliminar
  SettingsViewModel.confirmDatabaseDeletion()
    busy = true
    DatabaseResetService.reset()
      StorageService.recreate(remove)      [consultas en espera]
        close -> files.remove -> ready (migra 1..N)
      DatabaseGeneration.bump()
        -> repos: cache descartada en la siguiente lectura
        -> DashboardSession: periodo/filtro iniciales
        -> StartupViewModel.state = 'onboarding'
             App desmonta el outlet (y Ajustes) -> OnboardingPage
    si falla: busy = false, error en el modal
OnboardingPage (completed) -> navigateByUrl('/inicio') -> 'ready'
```

## Risks / Trade-offs

- [Si el borrado nativo falla después de `close()`, la base queda cerrada] → `recreate` siempre intenta `ready()` en un `finally`. Si el archivo sobrevivió, la app reabre la base anterior intacta y el modal muestra el error.
- [Al cambiar el estado de arranque se desmonta `SettingsPage` mientras su `confirmDatabaseDeletion()` sigue en `await`] → no se escriben señales de la vista tras un reinicio correcto (el `bump()` es lo último). Las señales de un view-model destruido son inofensivas, pero se prueba que no se lanza ningún error.
- [El teclado puede tapar el campo del modal en pantallas pequeñas] → la tarjeta está centrada y es corta. Se comprueba en el simulador de iOS y en el emulador de Android. Si hace falta, se envuelve en `keyboard-avoiding` dentro del propio organismo.
- [Que el outlet se remonte en una ruta distinta de Inicio] → decisión 5. Se verifica en el simulador, porque la prueba de Node no ejercita el stack nativo.
- [Una caché nueva que no consulte la generación] → se deja escrito en el comentario de `DatabaseGeneration` y lo cubre una prueba por repositorio.

## Migration Plan

No hay migraciones de esquema. Para el usuario, el cambio solo actúa cuando confirma el borrado. Para revertir basta con volver a la versión anterior de la app, porque la base no cambia de forma.

## Open Questions

- Textos finales del modal (título y cuerpo). Se propone "Eliminar base de datos" y "Se borrarán todos tus grupos, servicios y movimientos de este dispositivo. Esta acción no se puede deshacer." Se pueden ajustar sin afectar a las specs.
