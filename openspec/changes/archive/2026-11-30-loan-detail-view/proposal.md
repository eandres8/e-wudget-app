# Proposal

## Why

La vista de préstamos lista las tarjetas, pero no se pueden abrir: el usuario no puede ver el detalle de un préstamo ni sus pagos hechos, y no tiene dónde editarlo, pagar su cuota o eliminarlo. El template de diseño `resources/loans-detail.html` ya define esa pantalla; falta llevarla a la app. En esta etapa solo se construye la visual y su flujo, sobre información mock y sin lógica de dominio.

## What Changes

- Nueva pantalla de detalle de préstamo, abierta con una navegación push desde la tarjeta del préstamo, en la ruta `loan/:id`. Se oculta el menú inferior y se puede abrir por deeplink (`ewudgetapp://loan/<id>`).
- La pantalla muestra: encabezado con volver y editar, tarjeta con banco, label, estado, valor pendiente y cuota mensual, acciones Editar y Eliminar, la cuota actual pendiente con el botón Pagar y el historial de pagos realizados.
- Editar abre un bottom sheet con el formulario de préstamo precargado (banco, label, valor pendiente y cuota).
- Pagar abre un bottom sheet que muestra la cuota actual y permite confirmarla.
- Eliminar abre un diálogo de confirmación.
- Si el `id` no corresponde a un préstamo, la pantalla muestra un estado vacío con acción de volver.
- Las acciones son solo de flujo: guardar, confirmar el pago y confirmar la eliminación cierran el panel o regresan a la lista, sin modificar los datos. Es el mismo criterio que ya aplica el formulario de nuevo préstamo en `loans-view`.
- Los datos salen de un único conjunto de préstamos mock (con su historial de pagos y cuota pendiente), del que leen la lista y el detalle.
- Nuevo componente `confirm-dialog` reutilizable.
- La tarjeta del préstamo en la lista pasa a ser pulsable.

## Capabilities

### New Capabilities
- `loan-detail`: pantalla de detalle de un préstamo, su acceso por navegación y deeplink, el historial de pagos y los flujos de pagar, editar y eliminar sobre datos de demostración.

### Modified Capabilities
- `loans-view`: la tarjeta de cada préstamo pasa a ser pulsable y abre su detalle.

## Impact

- Rutas: `src/app/app.routes.ts` (ruta `loan/:id` fuera de los tabs, en el stack nativo) y `src/main.ts` si el deeplink requiere configuración del router.
- UI (`src/app/ui/loans`): `LoanDetailPage` y su view model; archivo de datos mock compartido; `LoansViewModel` pasa a leer de él en lugar de `SAMPLE_LOANS` y navega al detalle.
- Componentes compartidos nuevos: moléculas de cuota pendiente y de pago, organismos de encabezado de detalle, tarjeta de detalle, historial de pagos, formulario de pago y `confirm-dialog`. Se reutilizan `bottom-sheet`, `loan-form`, `status-badge` e `icon-button`; `loan-form` y `loan-list` reciben ajustes menores.
- Fuera de alcance: entidades de dominio, repositorios, servicios, persistencia SQLite y cambios de esquema. El mock se reemplazará cuando se modele el dominio.
- `app.json` ya define `scheme: "ewudgetapp"`; no se esperan dependencias nuevas.
