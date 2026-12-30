---
name: Base de datos
description: Modelo entidad-relación, diccionario de tablas y decisiones de almacenamiento de eWudget (SQLite local).
---

# Base de datos

## 1. Resumen y alcance

- **Motor:** SQLite local con `expo-sqlite`, a través de `@ng-native/expo/database`. No hay backend: la app funciona sin conexión.
- **Archivo:** `ewudget.db`. Se abre y migra de forma perezosa en el primer `ready()`, no al arrancar (`src/app/database/app.database.ts`).
- **PRAGMAs al abrir:** `foreign_keys = ON` y `journal_mode = WAL`.
- **Esquema:** versionado en `src/app/database/migrations/`, un archivo por versión. Versión actual: **8**.
- **Acceso:** solo mediante `StorageService` (`all`, `first`, `run`, `transaction`), que devuelve `Result` y no lanza excepciones. Los repositorios lo usan y mapean filas planas (`core/models`) a entidades (`core/entities`).

## 2. Modelo entidad-relación

Estado actual. Un movimiento tiene de 0 a 3 etiquetas, enlazadas por id en `movement_tag_link`, y si es el pago de una cuota apunta a su préstamo. Las compras y suscripciones pertenecen a una tarjeta y no generan movimientos.

```mermaid
erDiagram
    movement_tag {
        TEXT id PK
        TEXT name
        TEXT description
        TEXT icon
        INTEGER is_system "0 o 1"
    }
    movement_tag_link {
        TEXT movement_id PK
        TEXT tag_id PK
        INTEGER position
    }
    movement {
        TEXT id PK
        TEXT concept
        INTEGER amount
        TEXT kind
        TEXT detail
        TEXT icon
        INTEGER occurred_at
        TEXT loan_id FK "nulo si no es una cuota"
        INTEGER installment_number "nulo si no es una cuota"
    }
    loan {
        TEXT id PK
        TEXT bank
        TEXT label
        INTEGER pending
        INTEGER installment
        INTEGER due_day
        INTEGER next_installment
        TEXT next_due_on "YYYY-MM-DD"
        INTEGER created_at
        INTEGER closed_at "nulo si sigue abierto"
        INTEGER principal "nulo si se desconoce"
        INTEGER term "nulo si se desconoce"
    }
    credit_card {
        TEXT id PK
        TEXT name
        TEXT network
        TEXT last4
        INTEGER credit_limit
        INTEGER used "saldo manual"
        INTEGER cutoff_day
        INTEGER due_day
        INTEGER created_at
    }
    card_purchase {
        TEXT id PK
        TEXT card_id FK
        TEXT name
        INTEGER total
        INTEGER installments
        INTEGER purchased_at
        INTEGER created_at
    }
    card_subscription {
        TEXT id PK
        TEXT card_id FK
        TEXT name
        INTEGER amount
        TEXT frequency
        INTEGER charge_day
        INTEGER charge_month "nulo si es mensual"
        TEXT status
        INTEGER created_at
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

    movement ||--o{ movement_tag_link : "tiene"
    movement_tag ||--o{ movement_tag_link : "etiqueta"
    loan |o--o{ movement : "cuotas pagadas"
    credit_card ||--o{ card_purchase : "compras"
    credit_card ||--o{ card_subscription : "suscripciones"
```

`monthly_service`, `profile` y `app_setting` no se relacionan con otras tablas.

## 3. Diccionario de tablas

### `movement_tag`

Etiqueta con la que se clasifica un movimiento (Familia, Comida, Casa...). Antes `place`, y entre medias `movement_group`.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | Slug del preset (`familia`) o id de una etiqueta personalizada. Las del sistema usan ids fijos: `system-loan`, `system-card`, `system-installment`. |
| `name` | TEXT | NOT NULL | Nombre visible. |
| `description` | TEXT | NOT NULL | Texto secundario (`Etiqueta personalizada` en las creadas por el usuario). |
| `icon` | TEXT | NOT NULL | Nombre de Material Symbol. |
| `is_system` | INTEGER | NOT NULL, DEFAULT 0 | 1 para "Préstamos", "Tarjeta de Crédito" y "Cuota": la migración las siembra y no se editan ni se borran. |

### `movement_tag_link`

Une un movimiento con sus etiquetas, con un máximo de 3 por movimiento (regla del dominio, no del esquema).

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `movement_id` | TEXT | PK, FK `movement(id)` | El movimiento. |
| `tag_id` | TEXT | PK, FK `movement_tag(id)` | La etiqueta. |
| `position` | INTEGER | NOT NULL | Orden en que el usuario las marcó. |

Los repositorios borran los vínculos de forma explícita dentro de la transacción: no se confía en el `ON DELETE CASCADE`.

### `movement`

Ingreso o gasto registrado.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | UUID (`crypto.randomUUID`). |
| `concept` | TEXT | NOT NULL | Concepto escrito por el usuario. |
| `amount` | INTEGER | NOT NULL, `CHECK (amount > 0)` | Monto en COP, entero, siempre positivo. |
| `kind` | TEXT | NOT NULL, `CHECK (kind IN ('income','expense'))` | Signo del movimiento. |
| `detail` | TEXT | NOT NULL | Por defecto, la etiqueta de la categoría. |
| `icon` | TEXT | NOT NULL | Icono de la categoría. |
| `occurred_at` | INTEGER | NOT NULL | Epoch en milisegundos. |
| `loan_id` | TEXT | FK `loan(id)`, anulable | Préstamo cuya cuota paga. |
| `installment_number` | INTEGER | anulable | Número de la cuota pagada. |

Índices:

- `movement_occurred_at (occurred_at DESC)`, para listar los movimientos recientes.
- `movement_loan_installment (loan_id, installment_number)`, único cuando hay `loan_id`: una cuota no se registra dos veces.

### `loan`

Préstamo a nombre del usuario. Sus pagos son filas de `movement`.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | UUID. |
| `bank` | TEXT | NOT NULL | Entidad que prestó. |
| `label` | TEXT | NOT NULL | Texto libre del usuario; puede estar vacío. |
| `pending` | INTEGER | NOT NULL, `CHECK (pending >= 0)` | Saldo pendiente, el que indica el usuario tras cada pago. |
| `installment` | INTEGER | NOT NULL, `CHECK (installment > 0)` | Cuota mensual. |
| `due_day` | INTEGER | NOT NULL, `CHECK` 1 a 31 | Día de pago. |
| `next_installment` | INTEGER | NOT NULL, `CHECK (next_installment >= 1)` | Número de la próxima cuota. |
| `next_due_on` | TEXT | NOT NULL | Próximo vencimiento, `YYYY-MM-DD`. |
| `created_at` | INTEGER | NOT NULL | Epoch en milisegundos. |
| `closed_at` | INTEGER | anulable | Cuándo se cerró. |
| `principal` | INTEGER | anulable, `CHECK (principal > 0)` | Valor desembolsado. |
| `term` | INTEGER | anulable, `CHECK (term > 0)` | Plazo en cuotas. |

`principal` y `term` son anulables porque los préstamos anteriores a la versión 6 no los tienen.

### `credit_card`

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | UUID. |
| `name` | TEXT | NOT NULL | Nombre visible. |
| `network` | TEXT | NOT NULL, `CHECK` `visa`, `mastercard` o `amex` | Franquicia. |
| `last4` | TEXT | NOT NULL, `CHECK (length(last4) = 4)` | Últimos dígitos; texto para conservar los ceros. |
| `credit_limit` | INTEGER | NOT NULL, `CHECK (credit_limit > 0)` | Cupo. `limit` es palabra reservada en SQL. |
| `used` | INTEGER | NOT NULL, `CHECK (used >= 0)` | Saldo **manual**: lo que no está en ninguna compra. |
| `cutoff_day` | INTEGER | NOT NULL, `CHECK` 1 a 31 | Día de corte. |
| `due_day` | INTEGER | NOT NULL, `CHECK` 1 a 31 | Día de pago. |
| `created_at` | INTEGER | NOT NULL | Epoch en milisegundos. |

### `card_purchase`

Compra a cuotas con una tarjeta. Índice por `card_id`.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | Identificador. |
| `card_id` | TEXT | NOT NULL, FK `credit_card(id)` | La tarjeta. |
| `name` | TEXT | NOT NULL | Comercio o descripción. |
| `total` | INTEGER | NOT NULL, `CHECK (total > 0)` | Valor total. |
| `installments` | INTEGER | NOT NULL, `CHECK (installments >= 1)` | Número de cuotas. |
| `purchased_at` | INTEGER | NOT NULL | Fecha de compra, epoch en milisegundos. |
| `created_at` | INTEGER | NOT NULL | Epoch en milisegundos. |

### `card_subscription`

Cargo recurrente a una tarjeta. Índice por `card_id`. No cuenta en el saldo.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | TEXT | PK, NOT NULL | Identificador. |
| `card_id` | TEXT | NOT NULL, FK `credit_card(id)` | La tarjeta. |
| `name` | TEXT | NOT NULL | Nombre del servicio. |
| `amount` | INTEGER | NOT NULL, `CHECK (amount > 0)` | Valor del cobro. |
| `frequency` | TEXT | NOT NULL, `CHECK` `monthly` o `yearly` | Frecuencia. |
| `charge_day` | INTEGER | NOT NULL, `CHECK` 1 a 31 | Día de cobro. |
| `charge_month` | INTEGER | anulable, `CHECK` 1 a 12 | Mes de cobro; solo en las anuales. |
| `status` | TEXT | NOT NULL, `CHECK` `active`, `suspended` o `cancelled` | Estado. |
| `created_at` | INTEGER | NOT NULL | Epoch en milisegundos. |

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

Almacén clave-valor de ajustes. Guarda `onboarded = '1'` al terminar la configuración inicial y `database_alias`, el nombre que el usuario dio a su base (una etiqueta visible: el archivo sigue siendo `ewudget.db`).

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `key` | TEXT | PK, NOT NULL | Nombre del ajuste. |
| `value` | TEXT | NOT NULL | Valor serializado como texto. |

## 4. Mapeo dominio ↔ tablas

| Concepto de dominio | Tipo DDD | Persistencia |
|---|---|---|
| `Movement` | Entidad | Tabla `movement`. `Movement.register` valida concepto no vacío, monto positivo, que la categoría coincida con el `kind` y hasta 3 etiquetas sin repetir. |
| `Tag` | Value object (igualdad por `id`) | Tabla `movement_tag`. Un movimiento guarda `tags` y se enlazan en `movement_tag_link`. |
| `MonthlyService` | Value object | Tabla `monthly_service`. |
| `UserProfile` | Value object | Tabla `profile`. |
| `Loan` | Aggregate root | Tabla `loan`. Inmutable: cada cambio devuelve un préstamo nuevo. |
| `LoanPayment` | Value object | Sin tabla propia: se lee de `movement` por `loan_id`. |
| `LoanAmortization` | Value object | No se persiste: estima la tasa con `principal`, `term` e `installment`. |
| `CreditCard` | Aggregate root | Tabla `credit_card`. |
| `CardPurchase` | Entidad | Tabla `card_purchase`. Las cuotas facturadas se calculan, no se guardan. |
| `CardSubscription` | Entidad | Tabla `card_subscription`. |
| `CardAccount` | Value object (proyección) | No se persiste: saldo manual más lo pendiente de las compras. |
| `AppNotification` | Aggregate root | Sin tabla: datos de ejemplo en memoria. |
| `InitialSetup` | Aggregate root | Sin tabla propia: `SetupRepository.complete` guarda el perfil, el alias de la base, las etiquetas del usuario, los servicios y el flag `onboarded` en **una sola transacción**. Invariantes: nombres no vacíos, ids sin duplicar; no exige ninguna etiqueta. |
| `Money` | Value object | Columna `amount` (entero COP). |
| `BalanceSummary` | Value object (proyección) | No se persiste: `MovementRepository.summary()` lo calcula con `SUM`/`CASE`. |
| `MovementCategory` | Value object | No se persiste: constantes en `core/constants/movement-categories.ts`. |

Los repositorios reciben modelos planos (`TagModel`, `MovementModel`, `LoanModel`, `CreditCardModel`...) y los convierten a entidades con las funciones `toX`. Los nombres de columna van en `snake_case`; las entidades usan `camelCase`.

## 5. Decisiones de almacenamiento

### SQLite local, sin backend
- **Motivo:** la app es personal y debe funcionar sin conexión.
- **Consecuencia:** no hay sincronización ni multi-dispositivo. Si se necesitara, harían falta marcas de modificación, borrados lógicos y resolución de conflictos.

### Dinero como `INTEGER` en COP sin decimales
- **Motivo:** evitar errores de coma flotante; el peso colombiano se usa sin centavos.
- **Consecuencia:** no hay columna de moneda. Soportar otra moneda exige migración. `Money` (sobre `decimal.js`) redondea al construir.

### Fechas como epoch en milisegundos
- **Motivo:** ordenar y filtrar por rango con comparaciones enteras, sin depender de formatos de texto.
- **Consecuencia:** los límites del mes se calculan en la app (`Period`) y se pasan como parámetros.
- **Excepción:** `loan.next_due_on` es texto `YYYY-MM-DD`: es una fecha sin hora, y un instante podría cambiar de día con la zona horaria.

### Identificadores
- Movimientos, préstamos y tarjetas: UUID generado en el `nextId()` de su repositorio.
- Etiquetas y servicios: slug del preset o id personalizado, definidos en `core/constants/setup-presets.ts`.

### Etiquetas por referencia
- **Motivo:** un movimiento puede tener varias etiquetas, y renombrar o borrar una no debe reescribir movimientos. Se enlazan por id en `movement_tag_link`.
- **Excepción a "migraciones inmutables":** la migración 4 se reescribió (de `places-to-groups` a `places-to-tags`) porque la app aún no estaba publicada. Una base de desarrollo en versión 4 o superior no se actualiza: hay que borrarla.

### Categorías en código, no en BD
- **Motivo:** son 10 fijas (5 de ingreso, 5 de gasto) y no las edita el usuario.
- **Consecuencia:** el `id` de la categoría no se guarda; del movimiento solo quedan `detail` e `icon`.

### `profile` de fila única y `app_setting` clave-valor
- `CHECK (id = 1)` impone una sola fila de perfil.
- `app_setting` evita crear una tabla por cada ajuste suelto.

### Migraciones inmutables
- Un paso ya aplicado nunca se edita: el dispositivo recuerda su versión, y un paso cambiado solo correría en instalaciones nuevas. Todo cambio es un paso nuevo con `to: n+1`.

### Transacciones
- Las operaciones que escriben varias tablas usan `StorageService.transaction`: la configuración inicial, un movimiento con sus etiquetas, el pago de una cuota y el borrado de una etiqueta, un préstamo o una tarjeta.

### Pago de una cuota: `loan` y `movement` juntos
- **Motivo:** el préstamo y su movimiento deben cambiar juntos o no cambiar. Por eso `LoanRepository` también escribe en `movement`, y un índice único impide repetir la cuota.
- **Consecuencia:** eliminar un préstamo borra sus pagos y cambia el balance de meses pasados. Cerrarlo los conserva.

### Saldo de la tarjeta derivado
- **Motivo:** guardar el saldo y también las compras serían dos fuentes de verdad.
- **Consecuencia:** cambiar el día de corte recalcula el avance de todas las compras.

### Caché
- En memoria en los repositorios `tag`, `service` y `profile` (cambian poco). Se descarta cuando cambia `DatabaseGeneration`, es decir, al recrear la base.
- Movimientos, préstamos y tarjetas no se cachean.

### Balance calculado en SQL
- `income` y `expense` suman los movimientos del período y filtro elegidos, con un único `SELECT` con `SUM(CASE ...)`. El neto es su diferencia.
- El filtro por etiquetas usa `EXISTS` y no `JOIN`, para que un movimiento con dos etiquetas elegidas cuente una sola vez.

## 6. Historial de migraciones

| Versión | Cambio |
|---|---|
| 1 | Crea `place`, `movement` (con índice `movement_occurred_at`) y `profile`. |
| 2 | Seed de tres lugares de ejemplo. |
| 3 | Borra ese seed (los lugares vienen de la configuración inicial). Crea `monthly_service` y `app_setting`. |
| 4 | `place` → `movement_tag` (con `is_system`); crea `movement_tag_link` y enlaza cada movimiento con la etiqueta de su lugar; quita `movement.place`; siembra las tres etiquetas del sistema; la descripción `Lugar personalizado` pasa a `Etiqueta personalizada`. |
| 5 | Crea `loan`; añade `loan_id` e `installment_number` a `movement`, con su índice único. |
| 6 | Añade `principal` y `term` a `loan`. |
| 7 | Crea `credit_card`. |
| 8 | Crea `card_purchase` y `card_subscription`, con índices por `card_id`. |

## 7. Deuda y propuestas (no implementadas)

1. **Tarjetas sin conexión con movimientos.** Compras, cuotas y suscripciones no generan movimientos, así que no afectan el balance. Conectarlas exige decidir qué cuenta como gasto para no duplicar registros.
2. **Categoría no persistida.** Solo se conserva su etiqueta en `detail` y su icono. No se puede agrupar por categoría de forma fiable. Propuesta: columna `category_id` (las categorías pueden seguir en código).
3. **`monthly_service` aislado.** Sin día de vencimiento, monto esperado, relación con movimientos ni estado de pago.
4. **Notificaciones sin persistencia.** Muestran datos de ejemplo.
5. **Sin respaldo ni cifrado.** La contraseña de Ajustes es simulada y no hay exportación.
6. **Sin presupuestos, cuentas ni ahorro.** No existen en el dominio ni en el esquema.
