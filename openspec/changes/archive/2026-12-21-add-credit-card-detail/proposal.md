# Proposal

## Why

La vista de tarjetas ya lista y registra tarjetas, pero la fila no se puede pulsar: el usuario no puede corregir una tarjeta, eliminarla, ni ver qué compró con ella. El saldo utilizado es un número que se teclea una vez y nada lo mueve, así que se desactualiza desde el primer día. El diseño de detalle (`resources/credit-card-detail.html`) resuelve esto con la ficha de la tarjeta, sus compras en cuotas y sus suscripciones.

## What Changes

- Nueva pantalla **Detalle de Tarjeta**, empujada sobre las pestañas (sin menú inferior), a la que se llega pulsando una fila de la lista:
  - ficha con nombre, franquicia, últimos 4 dígitos, corte y pago, saldo utilizado y cupo disponible;
  - **editar** la tarjeta (los siete campos del alta) y **eliminar** la tarjeta con confirmación, llevándose sus compras y suscripciones;
  - estado de tarjeta inexistente.
- **Compras en cuotas** por tarjeta: registrar, editar y eliminar. La cuota en curso y lo que falta por pagar **se calculan solos** con la fecha de compra, el día de corte de la tarjeta y la fecha de hoy. No hay acción de "pagar cuota".
- **Saldo utilizado derivado**: pasa a ser el saldo manual de la tarjeta más lo que falta por pagar de sus compras. El campo "saldo actual" del alta se conserva y pasa a significar la parte manual. El cupo disponible, el resumen y la lista usan el saldo derivado.
- **Suscripciones** por tarjeta, mensuales o anuales, con ciclo de vida: se pueden **suspender**, **reanudar**, **cancelar** y **reactivar** sin borrarse de la base de datos. Solo desaparecen al eliminar la tarjeta. No suman al saldo utilizado.
- Persistencia en SQLite con una migración nueva (`008`): tablas de compras y de suscripciones. Ninguna migración publicada se edita.
- **Fuera de alcance:** compras con interés, registrar compras con fecha pasada (la fecha es siempre la de hoy), pagos manuales de cuotas, estados de cuenta, alertas de vencimiento, totales de suscripciones y deeplink al detalle.

## Capabilities

### New Capabilities
- `credit-card-detail`: la pantalla de detalle de una tarjeta: acceso, encabezado, ficha, saldo derivado, edición, eliminación y tarjeta inexistente.
- `credit-card-purchases`: las compras en cuotas de una tarjeta, su registro, edición y eliminación, y el cálculo automático de cuota en curso y saldo pendiente.
- `credit-card-subscriptions`: las suscripciones de una tarjeta, su frecuencia mensual o anual y su ciclo de vida (activa, suspendida, cancelada).

### Modified Capabilities
- `credit-cards-view`: las filas pasan a ser pulsables y abren el detalle (se retira "Tarjetas sin detalle"); el saldo utilizado de la lista y del resumen pasa a incluir las compras en cuotas.

## Impact

- **Dominio (`src/app/core`):**
  - `CreditCard` renombra su saldo a saldo manual y gana `update`;
  - entidades nuevas `CardPurchase` y `CardSubscription`, y el value object `CardAccount` (tarjeta + compras a una fecha) del que sale el saldo derivado;
  - `CreditLine` suma cuentas en vez de tarjetas;
  - modelos y repositorios nuevos (contrato, SQLite, mock), `CreditCardRepository` con `byId`, `update` y `remove`;
  - `CardPurchaseService` y `CardSubscriptionService`, y ampliación de `CreditCardService`.
- **Base de datos:** `database/migrations/008-card-purchases-subscriptions.ts`, su entrada en `migrations/index.ts` y prueba de upgrade en `migrations.test.ts`.
- **Navegación:** ruta `tarjeta/:id` en `app.routes.ts` (con su prueba) y navegación desde la fila.
- **UI (`src/app/ui/credit-cards`):** view-model y página de detalle, view-models de los formularios de compra y suscripción; ajustes a `CreditCardsViewModel`.
- **Componentes compartidos (`src/app/shared`):** ficha de tarjeta, secciones de compras y suscripciones, sus filas y formularios; `credit-card-item` gana press y chevron; `credit-card-form` admite modo edición.
- **Specs:** tres capacidades nuevas y un delta sobre `credit-cards-view`.
- Sin dependencias nuevas.
