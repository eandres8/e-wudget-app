---
name: Base de datos
description: Modelo entidad-relación, diccionario de tablas y decisiones de almacenamiento de FinanzApp (SQLite local).
---

# Base de datos

## 1. Resumen y alcance

- **Motor:** SQLite local con `expo-sqlite`, a través de `@ng-native/expo/database`. No hay backend: la app funciona sin conexión.
- **Archivo:** `ewudget.db`. Se abre y migra de forma perezosa en el primer `ready()`, no al arrancar (`src/app/core/gateways/app.database.ts`).
- **PRAGMAs al abrir:** `foreign_keys = ON` y `journal_mode = WAL`.
- **Esquema:** versionado en `src/app/core/gateways/migrations.ts`. Versión actual: **4**.
- **Acceso:** solo mediante `StorageService` (`all`, `first`, `run`, `transaction`), que devuelve `Result` y no lanza excepciones. Los repositorios lo usan y mapean filas planas (`core/models`) a entidades (`core/entities`).

## 2. Modelo entidad-relación

Estado actual. La relación entre `movement` y `movement_group` es **lógica** (por nombre): no hay clave foránea. Ver sección 7.

```mermaid
erDiagram
    movement_group {
        TEXT id PK
        TEXT name
        TEXT description
        TEXT icon
    }
    movement {
        TEXT id PK
        TEXT concept
        INTEGER amount
        TEXT kind
        TEXT group_name "lógica, sin FK"
        TEXT detail
        TEXT icon
        INTEGER occurred_at
    }
    monthly_service {
        TEXT id PK
        TEXT name
        TEXT icon
    }
    profile {
        INTEGER id PK "siempre 1"
        TEXT full_name
    }
    app_setting {
        TEXT key PK
        TEXT value
    }

    movement_group ||..o{ movement : "group_name (lógica)"
```

`monthly_service`, `profile` y `app_setting` no se relacionan con otras tablas.

Propuesta (no implementada): `movement.group_id TEXT NOT NULL REFERENCES movement_group(id)`, relación `movement_group ||--o{ movement`.

## 3. Diccionario de tablas

### `movement_group`

Propiedad o lugar al que pertenece el dinero (Mi Casa, Apto Arrendado...). Antes `place`.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | Slug del preset (`mi-casa`) o id de un grupo personalizado. |
| `name` | TEXT | NOT NULL | Nombre visible. |
| `description` | TEXT | NOT NULL | Texto secundario (`Grupo personalizado` en los creados por el usuario). |
| `icon` | TEXT | NOT NULL | Nombre de Material Symbol. |

### `movement`

Ingreso o gasto registrado.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | UUID (`crypto.randomUUID`). |
| `concept` | TEXT | NOT NULL | Concepto escrito por el usuario. |
| `amount` | INTEGER | NOT NULL, `CHECK (amount > 0)` | Monto en COP, entero, siempre positivo. |
| `kind` | TEXT | NOT NULL, `CHECK (kind IN ('income','expense'))` | Signo del movimiento. |
| `group_name` | TEXT | NOT NULL | Nombre del grupo al registrar. |
| `detail` | TEXT | NOT NULL | Por defecto, la etiqueta de la categoría. |
| `icon` | TEXT | NOT NULL | Icono de la categoría. |
| `occurred_at` | INTEGER | NOT NULL | Epoch en milisegundos. |

Índice: `movement_occurred_at (occurred_at DESC)`, para listar los movimientos recientes.

### `monthly_service`

Catálogo de servicios mensuales (Agua, Luz, Internet...).

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | Slug del preset o id personalizado. |
| `name` | TEXT | NOT NULL | Nombre visible. |
| `icon` | TEXT | NOT NULL | Icono. |

### `profile`

Perfil del usuario. Fila única.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | INTEGER | PK, NOT NULL, `CHECK (id = 1)` | Garantiza una sola fila. |
| `full_name` | TEXT | NOT NULL | Nombre completo. |

### `app_setting`

Almacén clave-valor de ajustes. Hoy solo guarda `onboarded = '1'` al terminar la configuración inicial.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `key` | TEXT | PK, NOT NULL | Nombre del ajuste. |
| `value` | TEXT | NOT NULL | Valor serializado como texto. |

## 4. Mapeo dominio ↔ tablas

| Concepto de dominio | Tipo DDD | Persistencia |
|---|---|---|
| `Movement` | Entidad | Tabla `movement`. `Movement.register` valida concepto no vacío, monto positivo y que la categoría coincida con el `kind`. |
| `Group` | Value object (igualdad por `id`) | Tabla `movement_group`. |
| `MonthlyService` | Value object | Tabla `monthly_service`. |
| `UserProfile` | Value object | Tabla `profile`. |
| `InitialSetup` | Aggregate root | Sin tabla propia: `SetupRepository.complete` inserta grupos, servicios y el flag `onboarded` en **una sola transacción**. Invariantes: al menos un grupo, nombres no vacíos, ids sin duplicar. |
| `Money` | Value object | Columna `amount` (entero COP). |
| `BalanceSummary` | Value object (proyección) | No se persiste: `MovementRepository.balance()` lo calcula con `SUM`/`CASE`. |
| `MovementCategory` | Value object | No se persiste: constantes en `core/constants/movement-categories.ts`. |

Los repositorios reciben modelos planos (`GroupModel`, `MovementModel`, `ProfileModel`, `BalanceModel`) y los convierten a entidades con las funciones `toX`. Los nombres de columna van en `snake_case`; las entidades usan `camelCase`.

## 5. Decisiones de almacenamiento

### SQLite local, sin backend
- **Motivo:** la app es personal y debe funcionar sin conexión.
- **Consecuencia:** no hay sincronización ni multi-dispositivo. Si se necesitara, habría que añadir ids estables y marcas de modificación.

### Dinero como `INTEGER` en COP sin decimales
- **Motivo:** evitar errores de coma flotante; el peso colombiano se usa sin centavos.
- **Consecuencia:** no hay columna de moneda. Soportar otra moneda exige migración. `Money` (sobre `decimal.js`) redondea al construir.

### Fechas como epoch en milisegundos
- **Motivo:** ordenar y filtrar por rango con comparaciones enteras, sin depender de formatos de texto.
- **Consecuencia:** el inicio de mes se calcula en la app (`startOfMonth(now())`) y se pasa como parámetro.

### Identificadores
- Movimientos: UUID generado en `MovementRepository.nextId()`.
- Grupos y servicios: slug del preset o id personalizado, definidos en `core/constants/setup-presets.ts`.

### Tabla `movement_group`, no `group`
- **Motivo:** `group` es palabra reservada en SQL. La migración 4 renombró `place` a `movement_group` y `movement.place` a `group_name`.

### Categorías en código, no en BD
- **Motivo:** son 10 fijas (5 de ingreso, 5 de gasto) y no las edita el usuario.
- **Consecuencia:** el `id` de la categoría no se guarda; del movimiento solo quedan `detail` e `icon`.

### `profile` de fila única y `app_setting` clave-valor
- `CHECK (id = 1)` impone una sola fila de perfil.
- `app_setting` evita crear una tabla por cada ajuste suelto.

### Migraciones inmutables
- Un paso ya aplicado nunca se edita: el dispositivo recuerda su versión, y un paso cambiado solo correría en instalaciones nuevas. Todo cambio es un paso nuevo con `to: n+1`.

### Transacciones
- Operaciones que escriben varias tablas (la configuración inicial) usan `StorageService.transaction`.

### Caché
- En memoria en los repositorios `group` y `profile` (cambian poco).
- `movement` no se cachea: lista y balance cambian con cada registro.

### Balance calculado en SQL
- `total` suma todos los movimientos; `income` y `expense` solo los del mes actual. Se calcula con un único `SELECT` con `SUM(CASE ...)`.

## 6. Historial de migraciones

| Versión | Cambio |
|---|---|
| 1 | Crea `place`, `movement` (con índice `movement_occurred_at`) y `profile`. |
| 2 | Seed de tres lugares de ejemplo. |
| 3 | Borra ese seed (los lugares vienen de la configuración inicial). Crea `monthly_service` y `app_setting`. |
| 4 | `place` → `movement_group`; `movement.place` → `movement.group_name`; actualiza la descripción `Lugar personalizado` a `Grupo personalizado`. |

## 7. Deuda y propuestas (no implementadas)

1. **`movement.group_name` sin FK.** Guarda el nombre, no el id. Renombrar un grupo rompe el vínculo con sus movimientos, y `foreign_keys = ON` no protege nada aquí. Propuesta: migración 5 que añada `group_id` con FK a `movement_group(id)`, rellene desde `group_name` y retire la columna antigua. SQLite no añade FKs con `ALTER TABLE`: requiere recrear la tabla.
2. **Categoría no persistida.** Solo se conserva su etiqueta en `detail` y su icono. No se puede agrupar por categoría de forma fiable. Propuesta: columna `category_id` (las categorías pueden seguir en código).
3. **`profile` nunca se inserta en producción.** Solo lo hace un test. Falta el flujo que capture el nombre.
4. **`monthly_service` aislado.** Sin día de vencimiento, monto esperado, relación con movimientos ni estado de pago, aunque `resources/theme.md` habla de alertas de vencimiento y pagos por inmueble.
5. **Sin presupuestos, cuentas, ahorro ni deudas.** No existen en el dominio ni en el esquema.
