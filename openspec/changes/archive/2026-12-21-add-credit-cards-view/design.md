# Design

## Context

Ver `proposal.md` para la motivación. El molde es la vista de préstamos, que ya recorre toda la cadena MVVM: `Loan` (entidad) → `LoanModel` (mapeo) → `LoanRepository` (contrato, SQLite y mock) → `LoanService` → `LoansViewModel` / `LoanFormViewModel` → `LoansPage` con organismos de `shared/`.

Estado actual relevante:
- El menú inferior sale de `NAV_ITEMS` (`core/constants/nav-items.ts`) y `MainPage` lo dibuja. Las pestañas son rutas hijas de `MainPage` en `app.routes.ts`.
- La base de datos está en la versión 6 (`database/migrations/001`–`006`). Una migración publicada no se edita.
- `resources/credit-cards.html` es solo maqueta: sus datos, sus totales y su `guardarTarjeta()` viven en la vista y asignan el mismo `id` a toda tarjeta nueva. No se porta su lógica, solo su aspecto.
- `LoanService` expone `revision` (signal que sube con cada escritura) y los view-models se releen con un `effect` sobre `revision` y `DatabaseGeneration`.

## Goals / Non-Goals

**Goals:**
- Una pestaña "Tarjetas" con lista, resumen y alta persistente, con la misma estructura de capas que préstamos.
- Reglas del cupo (disponible, porcentaje de uso, validación) en el dominio, no en la vista.

**Non-Goals:**
- Detalle, edición, eliminación, compras, pagos y estados de cuenta de una tarjeta.
- Calcular fechas de corte o de pago próximas, o mostrar alertas de vencimiento.
- La vista "Servicios" y el selector superior del diseño.

## Decisions

### D1. `CreditCard` como agregado inmutable, con `Money`
`CreditCard.register(terms, id, at): Result<CreditCard>` valida y construye, como `Loan.register`. Expone `limit`, `used` y `available` (`max(0, limit − used)`). Los totales y el porcentaje de uso se calculan en un value object `CreditLine` (o en funciones del dominio) sobre una lista de tarjetas, con porcentaje redondeado y acotado entre 0 y 100.

Se guardan en pesos enteros, como `loan`, usando `Money`.

*Alternativa descartada:* calcular totales en el view-model, como en el HTML del diseño. Mezclaría reglas de negocio con la presentación y repetiría el borde "cupo 0" en varios sitios.

### D2. Validación en la entidad, sin valores por defecto
El diseño rellena `"0000"`, `15` y `01` cuando faltan datos. Aquí un dato faltante o inválido falla con un mensaje en español, y el saldo vacío es el único valor por defecto ($0), porque una tarjeta nueva sin deuda es un caso legítimo.

Los últimos 4 dígitos se guardan como **texto** para conservar los ceros iniciales (`0042`).

*Alternativa descartada:* aceptar el default del diseño. Una tarjeta "•••• 0000" con corte el 15 inventado es un dato falso que el usuario no vería como tal.

### D3. Persistencia: tabla `credit_card` en la migración `007`
Una tabla `credit_card` con:
- `id TEXT PRIMARY KEY`
- `name TEXT NOT NULL`
- `network TEXT NOT NULL CHECK (network IN ('visa','mastercard','amex'))`
- `last4 TEXT NOT NULL CHECK (length(last4) = 4)`
- `credit_limit INTEGER NOT NULL CHECK (credit_limit > 0)`
- `used INTEGER NOT NULL CHECK (used >= 0)`
- `cutoff_day` y `due_day` INTEGER NOT NULL, `CHECK (… BETWEEN 1 AND 31)`
- `created_at INTEGER NOT NULL`

Se evita la palabra reservada `limit` como nombre de columna. El orden de lectura es `created_at, rowid`, como en préstamos.

El `id` lo genera el repositorio (`nextId()`), nunca la vista, para evitar el error del diseño, donde todas las tarjetas nuevas compartían id.

*Alternativa descartada:* guardar la tarjeta como JSON en `settings`. Perdería los `CHECK` y haría el detalle futuro más difícil de consultar.

### D4. Capas, igual que préstamos
- `CreditCardRepository` (contrato abstracto) con `all()`, `add()` y `nextId()`; implementaciones SQLite y mock. Todo responde `Result`.
- `CreditCardService` con `cards()`, `register(draft)`, un signal `revision` y el mensaje de fallo "No se pudo guardar la tarjeta". Recibe el borrador como texto tecleado (`CreditCardDraft`) y lo convierte a términos del dominio.
- `CreditCardsViewModel`: filas, totales formateados, estado `loading | ready | error`. Se relee con `effect` sobre `revision` y `DatabaseGeneration`.
- `CreditCardFormViewModel`: campos como signals, `open()`, `close()` y `submit()`. Conserva lo escrito si falla y no cierra mientras guarda.
- Registro en `core.providers.ts` (SQLite y mocks).

Solo se piden `all` y `add`, que es lo que necesita el alcance. Editar y eliminar se añadirán con el detalle.

### D5. Navegación: ruta `tarjetas` y cuarta pestaña
- `NAV_ITEMS` pasa a `[inicio, prestamos, tarjetas, ajustes]` con `{ path: '/tarjetas', label: 'Tarjetas', icon: 'credit_card' }`.
- Ruta hija `tarjetas` de `MainPage`, con `loadComponent` como las demás.
- `bottom-nav` ya recibe la lista por input, así que no necesita cambios de código, solo de pruebas: el test "orders the tabs" y el de `app.routes.test.ts`.

### D6. Componentes compartidos
Siguiendo `atomic-design-fundamentals` y reutilizando lo que hay (`page-header`, `dashboard-template`, `bottom-sheet`, `status-badge`, `stat-item`, `form-field`, `amount-field`, `text-field`, `segmented-toggle`/`choice-chip`, `icon`, `add-loan-banner`):
- **Molécula** `credit-card-item`: fila de tarjeta, sin chevron y sin press mientras no haya detalle.
- **Organismos** `credit-card-summary` (resumen con barra de uso), `credit-card-list` (cabecera "Mis tarjetas registradas" + "Nueva", filas, vacío y acceso punteado) y `credit-card-form`.
- Si `add-loan-banner` es genérico en lo visual, se reutiliza para el botón punteado; si trae texto de préstamos, se generaliza por input en lugar de duplicarlo.

Cada uno con su `.ts`, `.html` (plantillas de más de 10 líneas), `.test.ts` y selector sin prefijo `app-`.

### D7. Franquicia y color de la tarjeta
La franquicia es un tipo cerrado (`'visa' | 'mastercard' | 'amex'`), con su etiqueta ("Visa", "Mastercard", "American Express"; la fila abrevia a "Amex"). El color del ícono de la fila se **deriva de la franquicia**, no se guarda en base: el diseño lo fija a mano por banco (negro, morado, rojo), y eso no es un dato del dominio. Los tokens de color se toman de `theme.md` y de las clases existentes, sin hexadecimales sueltos.

### D8. Sin detalle: filas no pulsables
La fila no navega y no muestra chevron, para no prometer una pantalla que no existe. El día en que exista `tarjeta/:id` (cambio futuro, con `resources/credit-card-detail.html`), la fila gana `(press)` y chevron. No se deja una ruta ni un `press` vacíos.

### D9. Orden de la lista
Orden de registro (más antigua primero), como préstamos. El diseño inserta la nueva al inicio, pero aquí se prefiere la coherencia con la otra vista y un orden estable entre sesiones, dado que `created_at` ya lo da sin columna extra.

## Risks / Trade-offs

- **Saldo manual, no derivado:** el saldo utilizado lo escribe el usuario y no cambia solo, porque aún no hay compras ni pagos. Hasta que existan, el resumen puede desactualizarse → el texto del formulario lo llama "Saldo actual", y el detalle futuro asumirá su actualización.
- **Cupo mayor que el saldo no se exige:** se permite un saldo por encima del cupo, porque pasa en la realidad (intereses, sobrecupo). El disponible se corta en $0 y la barra en 100 % → es una decisión explícita, ya recogida en la spec.
- **Migración nueva sobre datos existentes:** `007` solo crea una tabla, sin tocar `movement` ni `loan`, así que el riesgo es bajo → una prueba de migración desde la versión 6 confirma que los préstamos y movimientos siguen intactos.
- **Cuatro pestañas en 390 pt:** caben, y el diseño original llegaba a cinco. Se verifica a mano en un dispositivo pequeño → si apretara, no se rediseña aquí.
- **`credit_limit` en vez de `limit`:** nombre menos natural, pero evita comillas y errores de SQL por la palabra reservada.

## Migration Plan

1. Añadir `007-credit-cards.ts` y registrarla al final de `migrations/index.ts`. Las instalaciones existentes la corren al abrir la app, y las nuevas, junto a las anteriores.
2. Rollback: la tabla es aditiva. Volver a una versión sin la pestaña deja la tabla sin usar, sin efecto sobre el resto.
3. No hay datos que migrar.
