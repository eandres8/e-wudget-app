# Proposal

## Why

La pantalla de notificaciones muestra ejemplos, no avisos del usuario, y nada le recuerda un corte o un pago si no abre la app. La app no tiene servidor, así que los avisos deben calcularse en el dispositivo y dejarse programados en el sistema operativo antes de que hagan falta.

## What Changes

- Los avisos se calculan a partir de las tarjetas, compras, suscripciones y pagos de servicios registrados. Reemplazan los datos mock en la app real.
- Tipo de aviso nuevo: cuotas de tarjeta por pagar, uno por tarjeta y corte, con el total.
- Los avisos se guardan en el dispositivo con su estado de lectura. Expandir uno lo marca como leído.
- La app programa notificaciones locales del sistema, que llegan aunque esté cerrada, y las corrige cuando cambian los datos.
- Pulsar una notificación del sistema abre la pantalla de notificaciones.
- El permiso se pide al registrar una tarjeta o el pago de un servicio, no al abrir la app. La pantalla permite activarlo después.
- El punto de la campana refleja si hay avisos sin leer.
- El aviso de suscripción pasa de "cargo confirmado" a "cobro previsto": la app no está conectada al banco.
- Al crear un servicio en Ajustes, la app explica que avisará después de su primer pago.

Fuera de alcance: notificaciones push remotas, tareas en segundo plano, cuotas de préstamos, preferencias de hora o anticipación, contador en el ícono de la app, botones de acción en la notificación, y registrar pagos o descartar avisos desde la pantalla.

## Capabilities

### New Capabilities

- `local-notifications`: qué hechos generan avisos y cuándo, cómo se mantienen al día con los datos, y su entrega por el sistema operativo sin servidor.

### Modified Capabilities

- `notification-center`: aviso de cuotas, lectura al expandir, avisos contraídos al abrir, texto del aviso de suscripción, indicador de la campana y activación del permiso.

## Impact

- **Requisitos previos:** `link-service-payments` implementado, y `add-notification-center` archivado antes de archivar este cambio, porque aquí se modifican sus requisitos.
- `src/app/database/migrations`: `010-notifications.ts`.
- `src/app/core`: reglas de avisos, repositorio SQLite de notificaciones, reconciliador, puerto de programación y sus bindings; `revision` en `CatalogService` y `LedgerService`.
- `src/app/ui`: notificaciones, arranque, campanas de Inicio, Préstamos y Tarjetas, y Ajustes.
- `src/main.ts`, `app.json` y `package.json`: dependencia nueva `expo-notifications`. Las compilaciones nativas deben regenerarse.
