# Design

## Context

Ver `proposal.md` para la motivación. El molde es el detalle de préstamo, que ya recorre la cadena completa: ruta `loan/:id` empujada sobre las pestañas → `LoanDetailViewModel` → `LoanService` → `LoanRepository` (con `byId`, `update`, `remove` transaccional) → `detail-template`, `detail-header`, `confirm-dialog` y `bottom-sheet`.

Estado actual relevante:
- `CreditCard` es inmutable, con `register(terms, id, at)`, `available` y `used`. `used` es hoy un dato tecleado: la entidad documenta que "nada lo cambia todavía". `CreditLine` suma tarjetas.
- `CreditCardRepository` solo tiene `all`, `add` y `nextId`. La base está en la versión 7; la tabla `credit_card` guarda `used` en pesos enteros.
- La base abre con `PRAGMA foreign_keys = ON`. Para préstamos, borrar es explícito y transaccional, sin `ON DELETE CASCADE`.
- `core/utils/calendar.ts` es la única fachada de fechas (`dayOfMonth(year, month, day)` ya recorta al último día del mes).
- `resources/credit-card-detail.html` es maqueta: su lógica (`cuotaActual` escrito a mano, `formatCOP` con comas, edición solo de nombre/saldo/cupo, `unshift` para las nuevas) no se porta. Solo su aspecto.

## Goals / Non-Goals

**Goals:**
- Detalle de tarjeta con editar y eliminar, con la estructura de capas de préstamos.
- Saldo utilizado derivado de las compras, calculado en el dominio y no en la vista.
- Suscripciones con ciclo de vida sin borrado.

**Non-Goals:**
- Compras con interés, fechas de compra pasadas, pago manual de cuotas, estados de cuenta, alertas de vencimiento.
- Totales de suscripciones y que cuenten en el saldo.
- Deeplink al detalle de una tarjeta.

## Decisions

### D1. El saldo derivado vive en un value object `CardAccount`
`CreditCard` conserva solo lo que el usuario decide. Su `used` pasa a llamarse `manualBalance` (la columna `used` no cambia: los datos existentes ya son saldos manuales). `CardAccount.of(card, purchases, today)` expone:
- `used` = `manualBalance` + suma de lo pendiente de cada compra,
- `available` = `max(0, limit − used)`,
- las compras con su progreso.

`CreditLine` pasa a sumar cuentas (`CardAccount[]`) en vez de tarjetas. El porcentaje de uso y los totales usan el saldo derivado.

*Alternativa descartada:* guardar el saldo utilizado y actualizarlo en cada compra. Dos fuentes de verdad que se desfasan, y el saldo no bajaría solo al facturarse una cuota.

### D2. Compras y suscripciones son entidades hijas de la tarjeta, con repositorio propio
`CardPurchase` y `CardSubscription` llevan `cardId` y se leen aparte de la tarjeta; el servicio compone la cuenta. Así la lista de tarjetas no carga suscripciones, y el detalle puede releer una sección sin tocar la otra.
- `CardPurchaseRepository`: `all()` (para los totales de la lista), `ofCard(cardId)`, `add`, `update`, `remove`, `nextId`.
- `CardSubscriptionRepository`: `ofCard(cardId)`, `add`, `update`, `nextId`. Sin `remove`: una suscripción nunca se borra por sí sola.
- `CreditCardRepository` suma `byId`, `update` y `remove(id)`. `remove` borra suscripciones, compras y tarjeta en **una transacción**, igual que `LoanRepository.remove`, sin `ON DELETE CASCADE`.

### D3. Cuotas facturadas calculadas con el corte (supuesto a confirmar)
El avance de una compra se calcula, no se guarda. Con la fecha de compra `P`, el día de corte `C` de la tarjeta y hoy `T`:
1. el primer corte es el primero en o después de `P` (el día `C` de cada mes, recortado al último día del mes cuando no existe);
2. la cuota `k` se factura en el corte `k`-ésimo;
3. `facturadas` = cortes con fecha ≤ `T`, hasta el total de cuotas;
4. cuota en curso = `min(total, facturadas + 1)`; pendiente = `max(0, total − facturadas × cuota)`, y 0 con todas facturadas.

Un día de corte nuevo recalcula todo, porque nada del avance está guardado. La cuota es `round(total / cuotas)` y no se reparte el remanente: al facturar la última, lo pendiente se fuerza a 0.

*Alternativa descartada:* pago manual de cada cuota, como en préstamos. Obliga al usuario a acordarse y el saldo derivado queda desactualizado cuando no lo hace.
*Supuesto:* una cuota se considera cubierta al llegar su corte, no al pagarse en el día de pago. Es lo más simple y no requiere acciones; si se prefiere contarla hasta el día de pago, solo cambia la regla del paso 3.

El cálculo vive en `CardPurchase` (funciones puras sobre `Moment`), con `now()` inyectado desde el servicio para probarlo con fechas fijas.

### D4. La fecha de compra es siempre hoy
El formulario no pide fecha. Evita un selector de fecha que la app no tiene y deja el escenario "compra de hoy" sin ambigüedad. Se guarda `purchased_at` para poder aceptar fechas pasadas en un cambio futuro sin migrar.

### D5. Suscripción: estado y frecuencia como tipos cerrados
`CardSubscription` tiene `status: 'active' | 'suspended' | 'cancelled'` y `frequency: 'monthly' | 'yearly'`. Los cambios de estado son métodos que devuelven una suscripción nueva: `suspend()`, `resume()`, `cancel()`, `reactivate()`; todos permitidos desde un estado válido y fallan con `Result` en otro caso. `chargeMonth` existe solo si la frecuencia es anual; la entidad lo exige y lo descarta en mensual.

Se permite reactivar una cancelada (decisión: no hay razón de dominio para que cancelar sea irreversible, y evita obligar a recrear la suscripción).

*Alternativa descartada:* un booleano `active`. No distingue "pausada un rato" de "dada de baja", que el usuario pidió por separado.

### D6. Persistencia: migración `008`
Dos tablas nuevas, sin tocar `credit_card`:
- `card_purchase`: `id`, `card_id TEXT NOT NULL REFERENCES credit_card (id)`, `name`, `total INTEGER CHECK (total > 0)`, `installments INTEGER CHECK (installments >= 1)`, `purchased_at INTEGER`, `created_at INTEGER`.
- `card_subscription`: `id`, `card_id` (FK igual), `name`, `amount INTEGER CHECK (amount > 0)`, `frequency CHECK IN ('monthly','yearly')`, `charge_day CHECK BETWEEN 1 AND 31`, `charge_month INTEGER CHECK (charge_month BETWEEN 1 AND 12)` (nulo en mensual), `status CHECK IN ('active','suspended','cancelled')`, `created_at`.
- Índices por `card_id` en ambas. Orden de lectura `created_at, rowid`.

`007` no se edita. La prueba de upgrade confirma que una base en versión 7 sube a 8 sin perder tarjetas.

### D7. Navegación: ruta `tarjeta/:id` fuera de las pestañas
Misma forma que `loan/:id`: ruta de primer nivel con `loadComponent`, sin menú inferior. La fila de la lista navega con el id. `back()` vuelve a donde se abrió, y si no hay historial reemplaza por `tarjetas`, igual que `LoanDetailViewModel`. Sin deeplink en este cambio.

### D8. Capas y view-models
- `CreditCardService` suma `byId`, `update(id, draft)`, `remove(id)` y `accounts()` (tarjetas + compras, para la lista). `revision` sube con cada escritura de tarjeta.
- `CardPurchaseService` (`ofCard`, `add`, `update`, `remove`) y `CardSubscriptionService` (`ofCard`, `add`, `update`, `suspend`, `resume`, `cancel`, `reactivate`) con su propio `revision`. Todos responden `Result` con mensajes en español y reciben el borrador como texto tecleado.
- `CreditCardDetailViewModel` (modelado sobre `LoanDetailViewModel`): estado `loading | ready | missing | error`, ficha derivada, edición, eliminación y navegación. Se relee con `effect` sobre `id`, las tres `revision` y `DatabaseGeneration`, descartando respuestas viejas.
- `CardPurchaseFormViewModel` y `CardSubscriptionFormViewModel`: campos como signals, `open`, `edit`, `close`, `submit`; conservan lo escrito si falla y no cierran mientras guardan. `CreditCardFormViewModel` gana modo edición.
- `CreditCardsViewModel` lee `accounts()` y se relee también con las `revision` de compras.

Las secciones de compras y suscripciones leen y fallan por separado: una lectura fallida de una no oculta la ficha ni la otra.

### D9. Componentes compartidos
Siguiendo `atomic-design-fundamentals`, reutilizando `detail-template`, `detail-header`, `confirm-dialog`, `bottom-sheet`, `status-badge`, `icon-badge`, `form-field`, `amount-field`, `text-field`, `segmented-toggle` y `stat-item`:
- **Moléculas:** `card-purchase-item` y `card-subscription-item`.
- **Organismos:** `credit-card-detail-card` (ficha + Editar/Eliminar, a la manera de `loan-detail-card`), `card-purchases-section`, `card-subscriptions-section`, `card-purchase-form`, `card-subscription-form` y `card-subscription-sheet` (contenido del panel de detalle con las acciones por estado).
- `credit-card-item` gana `press` y chevron; `credit-card-form` gana modo edición (título y etiqueta de guardado por input).

Cada uno con su `.ts`, `.html` (plantillas de más de 10 líneas), `.test.ts` y selector sin prefijo `app-`. Los formatos de dinero salen de `Money.format()` (puntos), no del `formatCOP` de la maqueta.

### D10. "Saldo manual" en los formularios
En alta y edición el campo es el saldo que **no** está en ninguna compra. El alta conserva la etiqueta "Saldo actual" (no hay compras todavía); la edición lo rotula "Saldo manual" con una línea que muestra el saldo utilizado total, para que el usuario no lo confunda con el de la ficha.

## Risks / Trade-offs

- **El saldo cambia solo con el tiempo.** Sin escrituras, la lista y el detalle solo se actualizan al releer. Mitigación: se leen al montar y en cada `revision`/`DatabaseGeneration`; si la app queda abierta pasando un corte, el saldo se corrige en la próxima lectura. Aceptado.
- **Regla de facturación supuesta (D3).** Contar la cuota al corte y no al día de pago adelanta la baja del saldo. Está aislada en una función y cubierta con escenarios; cambiarla es local.
- **Cambiar el día de corte reescribe el avance de todas las compras** sin avisar. Aceptado: es consecuencia de no guardar el avance. La pantalla de edición lo menciona en una línea.
- **Redondeo de la cuota.** Hasta $1 por compra de diferencia en el desglose; el pendiente nunca queda con remanente al terminar.
- **Tarjetas existentes.** Su `used` se interpreta como saldo manual: sin compras, el saldo mostrado no cambia. No hay migración de datos.
- **Dos formularios y un panel nuevos** aumentan el peso de la página de detalle; se mantiene cada formulario en su propio organismo y view-model para no repetir el caso de `LoanDetailViewModel`.
