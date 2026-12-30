# Design

## Context

Ver `proposal.md`. Estado actual relevante:

- `add-notification-center` dejó `AppNotification`, `ServicePaymentEstimate`, `NotificationRepository` (solo mock), `NotificationService` y la pantalla.
- `CreditCardService`, `CardPurchaseService` y `CardSubscriptionService` exponen `revision`, un signal que sube con cada escritura. `CatalogService` y `LedgerService` no.
- `DatabaseGeneration` cambia cuando se recrea la base.
- `@ng-native/expo/notifications` envuelve `expo-notifications` (no instalado) con signals para permiso, llegada y pulsación. Sin el módulo, las consultas responden vacío.
- `SplashService` es el patrón para lo nativo: contrato en `core`, implementación Expo enlazada en `main.ts` y Noop en pruebas.
- iOS admite 64 notificaciones locales pendientes por app.

## Goals / Non-Goals

**Goals:** que el conjunto de avisos sea función de los datos y la fecha; que repetir el proceso no tenga efectos; reglas probables sin dispositivo.

**Non-Goals:** ejecutar código con la app cerrada; un bus de eventos general.

## Decisions

### 1. Calcular el plan completo y reconciliar, en lugar de encolar mensajes

```
 revision (tarjetas, compras, suscripciones, catalogo, movimientos)
 generacion de la base | app al frente | permiso | llega una notificacion
                              |
                              v
                  NotificationReconciler  (una corrida a la vez)
                              |
             lee los datos -> planNotifications(datos, ahora)
                              |
              +---------------+----------------+
              v                                v
     NotificationRepository          NotificationScheduler
     (lista en SQLite)               (sistema operativo)
```

Cada corrida calcula qué debería existir y ajusta ambos destinos. Editar una tarjeta no exige recordar qué mensajes se emitieron.

- **Cola en memoria:** descartada como fuente de los avisos, porque muere con el proceso. En memoria queda solo la agrupación de disparos: con una corrida en marcha, cualquier cantidad de cambios deja pendiente una sola corrida más. Perderla no importa, porque el arranque reconcilia.
- **Outbox en SQLite:** descartado. Persistir "programar aviso X" obliga a anular mensajes cuando el dato cambia.
- **Tarea en segundo plano (`expo-background-task`):** descartada. El sistema decide cuándo corre y no garantiza una hora.

### 2. Reglas puras, una por tipo

`core/entities/notification-plan/`: `planNotifications(facts, now)` concatena cuatro reglas, `(facts, window) => PlannedNotification[]`. Cada elemento lleva `id`, `eventOn`, `reminders: Moment[]`, `since` (registro del dato de origen) y `content`.

| Regla | Id | Recordatorios (9:00 am) |
|---|---|---|
| Corte | `card-cutoff:<tarjeta>:<yyyy-MM>` | 1 día antes |
| Cuotas | `card-payment:<tarjeta>:<yyyy-MM del corte>` | 3 días antes y el mismo día |
| Servicio | `service-due:<servicio>:<yyyy-MM>` | 3 días antes y el mismo día |
| Suscripción | `subscription-charge:<suscripción>:<yyyy-MM>` | el mismo día |

- La ventana va de 30 días atrás a 60 adelante. Se planean hechos hasta 63 días adelante, porque su primer recordatorio, 3 días antes, puede caer dentro de los 60; los recordatorios sí se cortan en 60.
- El id usa el mes y no el día, para que cambiar el día de corte actualice el aviso en lugar de crear otro. El de cuotas usa el mes del corte porque dos cortes pueden tener su pago en el mismo mes (corte 30 y pago 31: el de febrero se paga el 31 de marzo, igual que el de marzo).
- **Cuotas:** por compra, `pending(corte - 1 día) - pending(corte)`. Da el valor exacto facturado, incluido el ajuste de la última cuota, sin repetir la aritmética de `CardPurchase`.
- **Saldo del corte:** `CardAccount.of(...).used` a la fecha menor entre hoy y el corte, con las compras hechas hasta entonces.
- El saldo manual de la tarjeta no es una cuota y no genera aviso de pago; el aviso de corte ya incluye la fecha límite.
- `calendar.ts` gana `addDays` y `atTime`. Sigue siendo el único archivo que usa `date-fns`.

`AppNotification` gana el tipo `card-payment` (`cardId`, `cardName`, `last4`, `dueDate`, `amount`, `purchases`), con su fábrica y validación.

### 3. Lista en SQLite

Migración `010-notifications.ts` (`to: 10`):

```sql
CREATE TABLE notification (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  event_on TEXT NOT NULL,        -- YYYY-MM-DD
  occurred_at INTEGER NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
  content TEXT NOT NULL          -- JSON según kind
);
```

`content` es JSON porque cada tipo tiene datos distintos y nunca se filtra por ellos. `notification.model.ts` lo convierte a la entidad pasando por sus fábricas; una fila ilegible se omite y se registra en consola, sin tumbar la lista. No hay clave foránea: los avisos pasados sobreviven a su origen.

Una función pura, `reconcileInbox(stored, planned, now)`, decide los cambios, que se aplican en una transacción:

| Caso | Efecto |
|---|---|
| Planeado, con primer recordatorio cumplido, no guardado | Se inserta sin leer, con `occurred_at = max(primer recordatorio, since)` |
| Guardado y planeado, hecho de hoy o futuro | Se actualiza `content` y `event_on`; `is_read` y `occurred_at` se conservan |
| Guardado, hecho de hoy o futuro, no planeado | Se retira |
| Guardado, hecho pasado | No se toca |
| Hecho de hace más de 90 días | Se elimina |

Un hecho anterior a `since` nunca se planea.

### 4. Puerto `NotificationScheduler`

`core/services/notification-scheduler/`: contrato, `ExpoNotificationScheduler` (en `main.ts`) y `NoopNotificationScheduler` (en `provideCoreMocks()`).

- `replaceAll(reminders)`: programa hasta 50, los más cercanos, solo con permiso. Compara con lo ya programado por identificador (`<id>#<n>`) y una huella de fecha y texto en `data`; cancela lo sobrante o cambiado y programa lo que falta. No confía en que repetir un identificador reemplace al anterior, porque Expo no lo documenta. Evita cancelar todo y volver a programar, que dejaría al usuario sin avisos si la app se cierra a medias.
- Permiso: `granted`, `blocked`, `askOnce()`, `ensurePermission()` y `openSettings()`. Al registrar se usa `askOnce()`, que solo pregunta si el usuario nunca respondió: tras una negativa, Android todavía permite preguntar y `ensurePermission()` volvería a hacerlo. El botón "Activar avisos" usa `ensurePermission()`.
- Señales: `arrived` y `takeTap()`.
- Android: crea el canal `reminders` antes de pedir el permiso, porque Android 13 no muestra el diálogo sin un canal. No se pide el permiso de alarmas exactas: para un recordatorio diario basta la hora aproximada.
- Registra el manejador que muestra las notificaciones con la app en primer plano.

El límite de 50 deja margen bajo los 64 de iOS. Los textos del sistema se escriben en `core/services/notification/reminder-text.ts`, sin valores.

### 5. `NotificationReconciler`

Servicio de `core` con `start()`, que `StartupViewModel` llama al quedar en `ready`. Un `effect` observa los disparadores del diagrama.

- Si cualquier lectura falla, la corrida termina sin escribir. Un error de lectura no debe interpretarse como "no hay tarjetas".
- Al cambiar `DatabaseGeneration`, la siguiente corrida vacía primero la lista. Así una corrida que esperaba durante el reinicio no deja avisos de la base borrada.
- Un fallo del programador se registra en consola y no impide actualizar la lista.
- Lista y sistema se ajustan por separado: sin permiso, la lista funciona igual.

`CatalogService` y `LedgerService` ganan `revision`, como los demás servicios.

### 6. Presentación

- `NotificationService` añade `markRead(id)`, `revision` y `hasUnread`, un signal que leen los view models de las tres campanas.
- `notification-item` empieza contraído y emite `read` al expandirse por primera vez. Empezar expandido, como ahora, marcaría todo como leído al abrir la pantalla.
- `App` provee `NotificationTapViewModel`: cuando el arranque está en `ready` y hay una pulsación sin atender, navega a `/notificaciones`. Espera a `ready` porque antes no existe el outlet.
- El permiso se pide desde `CreditCardFormViewModel` y `RegisterMovementViewModel` después de guardar, sin bloquear el cierre del formulario.
- La explicación al crear un servicio es un texto bajo el formulario de Ajustes. La app no tiene toast y un mensaje no lo justifica.

## Risks / Trade-offs

- [Si el usuario no abre la app en 60 días, dejan de llegar recordatorios] → Aceptado: sin servidor ni tareas garantizadas no hay forma fiable de renovarlos.
- [La app no sabe si se pagó la tarjeta] → Los textos dicen cuándo vence, nunca que falta pagar.
- [Ahorro de batería de Android puede retrasar u omitir avisos] → La lista los muestra al abrir la app.
- [Expo Go] → iOS: comprobado el 2026-12-30 en el simulador (iOS 27.3, Expo Go 58.0.9, permiso provisional): una notificación programada a 2 minutos llegó puntual con la app cerrada. iOS devuelve el disparador como segundos restantes, no como fecha, y por eso la huella va en `data`. Android: Expo Go no permite cargar `expo-notifications` (lo indica `@ng-native/expo`), así que exige una compilación de desarrollo. **Pendiente de comprobar en Android.**
- [Al reanudar una suscripción, la app no sabe desde cuándo estuvo suspendida] → Un cobro de los últimos 30 días que cayó durante la suspensión puede aparecer en la lista. Evitarlo exige guardar la fecha del cambio de estado.
- [Cambiar de zona horaria desplaza los recordatorios ya programados] → Se corrigen al volver a abrir la app.
- [Los textos del sistema pueden quedar en pantalla después de pagar] → Al abrir la app el aviso ya no está en la lista.

## Migration Plan

La migración 10 crea una tabla vacía. En la primera apertura tras actualizar, la lista se llena con los hechos de los últimos 30 días, sin leer, y desaparecen los ejemplos. El permiso no se pide en ese momento: la pantalla ofrece "Activar avisos". Como con las migraciones previas, no hay reversión a una versión anterior de la app.
