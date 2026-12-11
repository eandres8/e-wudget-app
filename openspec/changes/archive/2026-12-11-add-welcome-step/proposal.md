# Proposal

## Why

La configuración inicial arranca directamente pidiendo grupos, sin saludar ni saber quién usa la app. Además, la tabla `profile` existe pero nadie la escribe, así que el dashboard no puede mostrar el nombre del usuario. Y la base siempre se llama `ewudget.db`, algo que el usuario no reconoce ni eligió, y que debe teclear tal cual para borrarla.

## What Changes

- Nuevo paso previo en la configuración inicial: bienvenida, nombre o alias del usuario (obligatorio, máx. 50 caracteres) y alias de la base de datos (obligatorio, máx. 50 caracteres), con el mismo diseño de los pasos actuales.
- El alias de la base se normaliza: sin espacios al borde y cada tramo de espacios pasa a un solo `-`. Solo se aceptan letras A-Z sin tilde ni ñ, números y espacios. El largo se cuenta antes de reemplazar y sin la extensión `.db`.
- La configuración pasa de 2 a 3 pasos ("Paso N de 3"); "Volver" retrocede un paso en vez de ir siempre al paso 1.
- Al completar, se guardan el nombre (en `profile`) y el alias (en `app_setting`) junto con grupos y servicios, en la misma transacción.
- Ajustes muestra la base como `<alias>.db` y pide escribir ese nombre para eliminarla. Las instalaciones ya configuradas, sin alias, siguen usando `ewudget.db`.
- El alias es una etiqueta: el archivo físico en el dispositivo sigue siendo `ewudget.db`. No se renombra ni se migra nada.

## Capabilities

### New Capabilities

### Modified Capabilities
- `initial-setup`: pasa de dos a tres pasos y añade el paso de bienvenida con sus validaciones; completar guarda también nombre y alias; el reinicio vuelve a la bienvenida vacía.
- `database-settings`: el nombre mostrado y el texto de confirmación del borrado son el alias elegido más `.db`, con `ewudget.db` por defecto.

## Impact

- UI: `onboarding.page`, `onboarding.view-model`, `onboarding-template` (indicador de pasos), nuevo organismo `welcome-step` en `shared/organisms`.
- Dominio: `InitialSetup` incorpora nombre y alias; nuevo value object para el alias normalizado; `SetupRepository` (SQLite y mock) guarda `profile` y `app_setting`; `DatabaseInfoRepository` lee el alias.
- Sin migraciones de esquema: se usan `profile` y `app_setting`, que ya existen.
- Tests y specs de onboarding, setup, info de base y Ajustes que asumen "Paso N de 2" o `ewudget.db`.
