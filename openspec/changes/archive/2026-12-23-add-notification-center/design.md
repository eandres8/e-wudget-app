# Design

## Context

Ver `proposal.md`. Estado actual relevante:

- `page-header` y `dashboard-header` ya emiten `notificationsPress`; ninguna página lo escucha. El punto rojo está fijo en `true`.
- `loan/:id` y `tarjeta/:id` son el patrón de pantalla apilada: ruta hermana del shell, `detail-template` y `detail-header` (con `editable`).
- `MonthlyService` solo tiene `id`, `name` e `icon`, y ningún movimiento referencia un servicio.

## Goals / Non-Goals

**Goals:** un modelo que la siguiente iteración pueda alimentar con datos reales sin cambiar la pantalla.

**Non-Goals:** persistencia, generación y programación de avisos, eventos de dominio, mutaciones (leer, descartar, pagar).

## Decisions

### 1. `AppNotification` es una entidad con contenido discriminado por tipo

`id`, `occurredAt`, `isRead` y `content`, una unión por `kind`:

| kind | datos |
|---|---|
| `card-cutoff` | cardId, cardName, last4, cutoffDate, dueDate, balance |
| `service-due` | serviceId, serviceName, icon, dueDate, estimatedAmount |
| `subscription-charge` | subscriptionId, subscriptionName, cardId, cardName, last4, amount, chargedAt |

Una fábrica por tipo devuelve `Result` y rechaza nombres vacíos, valores no positivos (el saldo de corte admite cero). `category` (`cards` o `services`) es un getter.

- Los datos son una copia de lo que se avisó, no una referencia viva: un aviso de cargo no cambia si la suscripción cambia después. Las otras entidades se referencian solo por id.
- El nombre evita chocar con el tipo global `Notification`, que ocultaría un import olvidado.
- Alternativa descartada: una subclase por tipo. La unión hace que el compilador exija cubrir los tres casos en la vista.
- Los textos ("Fecha de corte…", "Hace 2 d") no viven en la entidad: los arma el view model.

### 2. `ServicePaymentEstimate` es un value object puro

`ServicePaymentEstimate.from(payments)` recibe `{ paidAt, amount }[]` y devuelve `Result`; falla sin pagos. Agrupa por mes, suma, promedia los 3 meses más recientes con pagos (redondeo de `Money`) y usa `addMonths(último pago, 1)`.

Recibe la lista en lugar de leerla porque el enlace pago-servicio se define en la siguiente iteración. Asume periodicidad mensual.

### 3. Repositorio y servicio

`NotificationRepository.all(): Promise<Result<readonly AppNotification[]>>`, con `MockNotificationRepository` enlazado en `provideCore()` y en `provideCoreMocks()`. `NotificationService.notifications()` los ordena del más reciente al más antiguo, como `LoanService` con su repositorio.

El mock genera fechas relativas a hoy, usa los ids de tarjeta del mock de tarjetas (`nu`, `bancolombia`) y obtiene el aviso de servicio con `ServicePaymentEstimate` sobre un historial de ejemplo ($165.000, $180.000, $190.200). Dos avisos sin leer y uno leído.

### 4. Presentación

```
notifications-page (ui/notifications/view)  --> NotificationsViewModel
  detail-template
    detail-header   (title, subtitle, editable=false)
    notification-list      organismo: filtros (choice-chip), vacío, lista
      notification-item    molécula: icon-badge, textos, chevron, botón
```

El filtro y lo expandido son estado de presentación: el view model guarda el filtro y cada item su apertura. `notification-item` emite `open` y el view model navega a `['/tarjeta', cardId]`.

### 5. Navegación

Ruta `notificaciones` hermana del shell. `DashboardViewModel`, `LoansViewModel` y `CreditCardsViewModel` exponen `openNotifications()` con `NativeNavigation`, como `open(id)` en préstamos.

### 6. Diferencias con el template

Sin barra de estado dibujada (es la del sistema), sin "Cuotas", "Ver servicios" (no hay pantalla de servicios) ni botones de acción. Colores y tipografía del tema de la app, no los del HTML. El subtítulo dice "sin leer" en lugar de "pendientes de acción", porque no hay acciones.

## Risks / Trade-offs

- [Los usuarios ven avisos inventados] → Aceptado para validar la visual; la siguiente iteración reemplaza el binding.
- [En la app real las tarjetas del mock no existen en SQLite, así que "Ver tarjeta" muestra "Tarjeta no encontrada"] → Aceptado; el enlace se prueba con los mocks.
- [El punto rojo sigue fijo] → Coincide con el mock, que siempre tiene sin leer; conectarlo va con el comportamiento.
