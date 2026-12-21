# Tasks

Skills a usar al implementar: `domain-driven-design` (grupos 1 y 2) y `atomic-design-fundamentals` (grupo 5). Después de cada grupo, correr `npm test` y `npm run typecheck`, y borrar `node_modules/.vitest-cache` si se editó un `.html`.

## 1. Dominio: tarjeta, compras, suscripciones y cuenta

- [x] 1.1 En `core/entities/credit-card.ts`, renombrar `used` a `manualBalance` (la columna sigue siendo `used`) y añadir `update(terms)` que revalida con las mismas reglas del alta y conserva `id` y `createdAt`. Ajustar las pruebas existentes. Verificar con `credit-card.test.ts`: cada validación también al editar y que `id`/`createdAt` no cambian.
- [x] 1.2 Crear `core/entities/card-purchase.ts` con `CardPurchase.register(terms, id, cardId, at)` (descripción no vacía, cuotas entero ≥ 1, total > 0) y las funciones puras `billedInstallments(cutoffDay, today)`, `currentInstallment`, `installmentAmount` y `pending` (D3). Verificar con `card-purchase.test.ts` contra los escenarios de `credit-card-purchases`: compra antes y después del corte, el día de corte, corte 31 en febrero, redondeo de $100.000 en 3 cuotas, compra de hoy y compra terminada.
- [x] 1.3 Crear `core/entities/card-subscription.ts` con `register` (nombre, monto > 0, día 1–31, mes 1–12 solo si es anual, estado inicial `active`), `update` y los cambios de estado `suspend`, `resume`, `cancel`, `reactivate` que devuelven una suscripción nueva y fallan desde un estado no válido. Verificar con `card-subscription.test.ts`: validaciones, mes descartado en mensual, cada transición válida e inválida y que los datos no cambian al cambiar de estado.
- [x] 1.4 Crear `core/entities/card-account.ts` (`CardAccount.of(card, purchases, today)` con `used`, `available` y compras con progreso) y hacer que `CreditLine.of` sume cuentas. Verificar con `card-account.test.ts` y `credit-line` los escenarios de saldo derivado: $1.000.000 manual + $2.280.000 pendientes = $3.280.000 y disponible $4.720.000, sobregiro, suscripciones sin efecto y lista vacía.

## 2. Persistencia, repositorios y servicios

- [x] 2.1 Crear `database/migrations/008-card-purchases-subscriptions.ts` con `card_purchase` y `card_subscription` (D6) e índices por `card_id`, y añadirla al final de `migrations/index.ts`. Verificar con una prueba en `migrations.test.ts` que una base en versión 7 con tarjetas sube a 8 sin perderlas y que los `CHECK` y la clave foránea rechazan datos inválidos.
- [x] 2.2 Crear `core/models/card-purchase.model.ts` y `card-subscription.model.ts` con el tipo almacenado y el mapeo a entidad (`charge_month` nulo en mensual). Verificar con pruebas de ida y vuelta.
- [x] 2.3 Ampliar `CreditCardRepository` con `byId`, `update` y `remove`, y crear `core/repositories/card-purchase/` y `card-subscription/` (contrato, SQLite y mock, todos con `Result`). `remove` de la tarjeta borra suscripciones, compras y tarjeta en una transacción. Verificar con pruebas de cada implementación: orden de registro, ids distintos, `byId` inexistente, borrado todo o nada con fallo simulado, y que el repositorio de suscripciones no ofrece borrado.
- [x] 2.4 Crear `CardPurchaseService` y `CardSubscriptionService`, y ampliar `CreditCardService` con `byId`, `update(id, draft)`, `remove(id)` y `accounts()` (D8). Cada servicio con su `revision`, mensajes en español y fallo como `Result`. Registrar los repositorios y servicios en `core.providers.ts` (SQLite y mocks). Verificar con las pruebas de servicio: borrador inválido, alta, edición, cada cambio de estado, eliminación, `revision` que sube solo en éxito y fallo de escritura con mensaje.

## 3. Navegación y lista de tarjetas

- [x] 3.1 Añadir la ruta `tarjeta/:id` en `app.routes.ts` fuera de las pestañas (D7) y probarla en `app.routes.test.ts`. Verificar que se resuelve a la página de detalle y que no usa `MainPage`.
- [x] 3.2 Hacer pulsable `credit-card-item` (rol botón, nombre de la tarjeta como etiqueta, chevron) y emitir la navegación desde `credit-card-list`. Hacer que `CreditCardsViewModel` lea `accounts()`, se relea con las `revision` de compras y muestre saldo y disponible derivados. Verificar con las pruebas de la molécula, el organismo, el view-model y la página: fila pulsable que navega, saldo derivado en fila y resumen, y que la prueba de "sin detalle" se retira.

## 4. View-models del detalle

- [x] 4.1 Crear `ui/credit-cards/viewmodel/credit-card-detail.view-model.ts` (D8): estado `loading | ready | missing | error`, ficha con saldo derivado, edición, eliminación con resumen de compras y suscripciones, `back()` con respaldo a `tarjetas`, y relectura con descarte de respuestas viejas. Verificar con su prueba: carga, inexistente, error, edición válida e inválida, eliminación confirmada, cancelada y fallida.
- [x] 4.2 Crear `card-purchase-form.view-model.ts` y `card-subscription-form.view-model.ts` (`open`, `edit`, `close`, `submit`, conservan lo escrito si falla y no cierran mientras guardan; el de suscripción oculta el mes si es mensual) y dar modo edición a `credit-card-form.view-model.ts`. Verificar con sus pruebas: alta, edición, cada validación y fallo con el panel abierto.
- [x] 4.3 Añadir al view-model del detalle el estado y las acciones de las secciones: compras (lista con cuota en curso y pendiente, eliminación con confirmación) y suscripciones (lista con contador de activas, panel de detalle, suspender, reanudar, cancelar con confirmación, reactivar), cada sección con su estado de lectura. Verificar con las pruebas de los escenarios de `credit-card-purchases` y `credit-card-subscriptions`, incluida una sección fallida con la otra intacta.

## 5. Componentes compartidos

- [x] 5.1 Crear las moléculas `card-purchase-item` (descripción, fecha · cuota, total, cuota por mes, "Pagada", acciones editar y eliminar) y `card-subscription-item` (nombre, cobro y frecuencia, valor, insignia de estado distinguible por texto y color). Verificar con sus tests: textos de los escenarios, "1 cuota (sin interés)", mensual y anual, y los tres estados.
- [x] 5.2 Crear los organismos `credit-card-detail-card` (ficha, saldo utilizado y disponible, Editar y Eliminar) y `card-purchases-section` / `card-subscriptions-section` (cabecera con contador y "Agregar", filas, mensaje vacío y de error). Verificar con sus tests: eventos emitidos, estado vacío y error.
- [x] 5.3 Crear los organismos `card-purchase-form`, `card-subscription-form` y `card-subscription-sheet` (datos del panel y acciones según el estado), y dar modo edición a `credit-card-form` (título, etiqueta de guardado y línea con el saldo utilizado total). Verificar con sus tests: orden de campos, mes solo en anual, acciones por estado y emisión de `submitted` y `cancelled`.

## 6. Página de detalle

- [x] 6.1 Crear `ui/credit-cards/view/credit-card-detail-page/` (`.ts`, `.html`, `.test.ts`) con `detail-template`, `detail-header` ("Detalle de Tarjeta"), ficha, secciones, `bottom-sheet` de edición, compra, suscripción y detalle de suscripción, y `confirm-dialog` para eliminar tarjeta, eliminar compra y cancelar suscripción; más los estados de carga, inexistente y error. Verificar con la prueba de página: abrir desde la lista, volver, editar la tarjeta, registrar una compra que sube el saldo, registrar y suspender una suscripción, eliminar y volver a la lista.

## 7. Verificación integral

- [x] 7.1 Correr `npm test`, `npm run typecheck` y `openspec validate add-credit-card-detail`, y verificar que pasan sin errores.
- [x] 7.2 Probar en simulador: abrir una tarjeta, registrar una compra en cuotas y comprobar que el saldo y el disponible cambian en el detalle y en la lista, editar y eliminar la compra, crear una suscripción mensual y una anual, suspenderla, cancelarla y reactivarla, cerrar y reabrir la app, y eliminar la tarjeta. Verificar con el recorrido completo contra los escenarios de las cuatro specs.

## Workflow follow-up

- Archivar el cambio cuando esté revisado e implementado, para que las tres capacidades nuevas pasen a las specs principales y `credit-cards-view` reciba sus cambios.
- Cambios futuros: compras con fecha pasada o con interés, deeplink al detalle y totales de suscripciones.
