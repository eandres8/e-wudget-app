# Proposal

## Why

La campana de Inicio, Préstamos y Tarjetas no hace nada: no hay pantalla ni modelo de notificaciones. Este cambio crea el modelo de dominio, la pantalla (basada en `resources/notification-center.html`) y la navegación, para que la siguiente iteración solo tenga que definir el comportamiento y el origen real de los datos.

## What Changes

- Modelo de dominio de tres tipos de notificación: fecha de corte de tarjeta, servicio público por vencer y cargo de suscripción confirmado en tarjeta.
- Regla de estimación de un servicio a partir de sus pagos anteriores: valor promedio de los últimos 3 meses y fecha según el último pago.
- Repositorio de notificaciones con **datos mock**, usado también en la app real hasta la siguiente iteración.
- Pantalla "Notificaciones" con filtros (Todas, Tarjetas, Servicios), tarjetas que se expanden y contraen, contador de no leídas y enlace a la tarjeta.
- La campana de Inicio, Préstamos y Tarjetas abre la pantalla, apilada sobre los tabs.

Fuera de alcance: de dónde salen las notificaciones reales, cuándo se generan ("cerca de vencerse"), notificaciones del sistema (push o locales), marcar como leída, registrar pago, descartar, enlazar pagos con servicios, y las cuotas de préstamos que aparecen en el template.

## Capabilities

### New Capabilities

- `notification-center`: la pantalla de notificaciones, los tipos que muestra, cómo se accede a ella y cómo se estima el pago de un servicio.

### Modified Capabilities

Ninguna. Los specs de préstamos y tarjetas ya describen la campana y su indicador, y esos requisitos no cambian.

## Impact

- `src/app/core`: entidades, repositorio (contrato y mock), servicio y sus bindings en `core.providers.ts`.
- `src/app/shared`: componentes nuevos para la lista de notificaciones; `detail-header` gana un subtítulo opcional.
- `src/app/ui`: feature nueva `notifications`; los view models de Inicio, Préstamos y Tarjetas abren la ruta.
- `src/app/app.routes.ts`: ruta `notificaciones`.
- Sin migraciones ni dependencias nuevas.
- Quien use la app verá notificaciones de ejemplo, no propias.
