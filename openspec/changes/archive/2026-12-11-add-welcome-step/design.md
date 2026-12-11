# Design

## Context

La configuración inicial es `OnboardingPage` + `OnboardingViewModel` sobre `onboarding-template`, con `groups-step` y `services-step` como organismos. `SETUP_STEPS = 2` es una constante y `back()` asume que el paso anterior es el 1. `InitialSetup` (agregado) solo conoce grupos y servicios, y `SqliteSetupRepository.complete` los inserta junto con el flag `onboarded` en `app_setting`, en una transacción.

El nombre de la base es `DATABASE_NAME = 'ewudget.db'` en `app.database.ts`. Lo usan `appDatabase` (abre el archivo), `DatabaseResetService` (lo borra) y `SqliteDatabaseInfoRepository` (lo muestra). Ajustes ya recibe el nombre a mostrar y a teclear desde `DatabaseInfo.fileName`. La tabla `profile (id = 1, full_name)` existe desde la migración 1, pero nada la escribe.

## Goals / Non-Goals

**Goals:**
- Un paso 1 de bienvenida con el mismo diseño que los demás, y el resto de pasos desplazados sin perder lo escrito al volver.
- Validación y normalización del alias en el dominio, no en la vista.
- Guardar nombre y alias en la misma transacción que grupos y servicios.

**Non-Goals:**
- Renombrar o mover el archivo SQLite físico: el alias es una etiqueta. `DATABASE_NAME` sigue siendo el archivo que se abre y se borra.
- Editar el nombre o el alias después, en Ajustes.
- Migraciones de esquema: `profile` y `app_setting` bastan.

## Decisions

**Alias como value object `DatabaseAlias`** (`core/entities`). `DatabaseAlias.create(raw): Result<DatabaseAlias>` aplica, en orden: trim; vacío falla; más de 50 caracteres (contados tras el trim y antes de reemplazar) falla; cualquier carácter fuera de `A-Z a-z 0-9` y espacio falla (tildes, ñ y también `-`); luego cada tramo de espacios pasa a `-`. Expone `value` (`Mi-Casa`) y `fileName` (`Mi-Casa.db`). Un `DatabaseAlias.default` (`ewudget`) cubre las instalaciones sin alias. Alternativa descartada: filtrar teclas mientras se escribe; ocultaría la regla y se comporta distinto según el teclado. Se valida al pulsar "Continuar", como ya hace "Elige al menos un grupo", con el mensaje en el `error` existente del template.

**Nombre del usuario en `UserProfile`.** Se añade `UserProfile.create(raw): Result<UserProfile>` (trim, obligatorio, máx. 50) y el constructor público se mantiene para el mapeo desde la base y los mocks.

**`InitialSetup` incorpora ambos.** `InitialSetup.create(profile, alias, groups, services)` sigue naciendo válido o no nace. El repositorio añade a la transacción actual `INSERT OR REPLACE INTO profile (id, full_name)` y `INSERT OR REPLACE INTO app_setting ('database_alias', <value>)`. Así el guardado es atómico y un fallo no deja un nombre guardado sin setup completo.

**Lectura del alias.** `SqliteDatabaseInfoRepository` lee `database_alias` de `app_setting` y arma `DatabaseInfo.fileName` con `DatabaseAlias.fileName`; si no hay fila usa el valor por defecto, lo que mantiene `ewudget.db` en las instalaciones previas. Ajustes y `confirm-dialog` no cambian: ya usan `info.fileName`. Tras un reinicio de la base, `app_setting` se vacía con el archivo y el onboarding vuelve a pedir el alias.

**Pasos en el view-model.** `SETUP_STEPS = 3`. El estado de bienvenida son dos signals (`userName`, `databaseAlias`) que viven en el view-model, así que sobreviven a ir y volver. `back()` hace `step - 1`. Las etiquetas salen de una tabla por paso: "Continuar a Grupos" / "Continuar a Servicios" / "Comenzar a Usar FinanzApp", y "Volver a Bienvenida" / "Volver a Grupos". `next()` valida según el paso actual.

**UI.** Nuevo organismo `welcome-step` en `shared/organisms` (con su `.html`, porque la plantilla supera 10 líneas): `step-hero` con el mensaje de bienvenida y dos `form-field` con `text-field`. Los textos de ayuda indican las reglas del alias y que será el nombre a escribir para borrar la base. Se basa en `atomic-design-fundamentals`; el dominio, en `domain-driven-design`.

## Risks / Trade-offs

- [El alias no es el nombre real del archivo y puede parecerlo] → La spec lo llama "nombre de la base" y el texto de ayuda del paso lo presenta como el nombre que se escribe al borrar; no se promete que exista un archivo con ese nombre.
- [Tests que asumen "Paso N de 2", "Volver a Grupos" en el paso 2 o `ewudget.db`] → Se actualizan en el mismo grupo de tareas que cambia el comportamiento.
- [Caché de Vitest con plantillas `.html` viejas] → Borrar `node_modules/.vitest-cache` tras editar un `.html`.
- [El alias solo admite ASCII, así que "Cuentas año" se rechaza] → Es la regla pedida; el mensaje de error la explica.
