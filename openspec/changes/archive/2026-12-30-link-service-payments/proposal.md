# Proposal

## Why

La app no sabe qué movimientos pagan un servicio mensual: el catálogo solo guarda nombre e ícono, y ningún movimiento lo referencia. Sin ese enlace no hay historial, y la estimación del próximo pago (ya modelada en `add-notification-center`) no tiene datos reales de los que partir.

## What Changes

- El formulario "Nuevo Movimiento" permite elegir, de forma opcional, el servicio que paga un egreso.
- El movimiento guarda ese enlace, y la app puede leer los pagos de cada servicio.
- Borrar un servicio conserva sus movimientos y les quita el enlace.
- Migración de base de datos nueva (versión 9). Los movimientos existentes quedan sin servicio.

Fuera de alcance: enlazar movimientos ya registrados, elegir la fecha del pago, editar o borrar movimientos, registrar el día de pago de un servicio, mostrar la estimación en pantalla y generar avisos (esto último es el cambio `add-local-notifications`).

## Capabilities

### New Capabilities

- `service-payments`: enlace opcional entre un egreso y el servicio mensual que paga, y su conservación como historial del servicio.

### Modified Capabilities

Ninguna. Las etiquetas (`movement-tags`) y el resto del registro de movimientos no cambian sus requisitos.

## Impact

- `src/app/database/migrations`: `009-movement-service.ts`.
- `src/app/core`: entidad `Movement`, su modelo, el repositorio de movimientos (SQLite y mock) y `LedgerService`.
- `src/app/shared`: campo nuevo en `movement-form` y una molécula de elección única.
- `src/app/ui/dashboard`: `RegisterMovementViewModel` y la página de Inicio.
- Sin dependencias nuevas.
- `add-local-notifications` depende de este cambio.
