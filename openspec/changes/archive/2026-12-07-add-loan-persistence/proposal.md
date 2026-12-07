# Proposal

## Why

La vista de préstamos y su detalle trabajan sobre datos de demostración: guardar, pagar, editar y eliminar no cambian nada. El usuario necesita registrar sus préstamos reales y que cada cuota pagada quede como un gasto en sus movimientos.

## What Changes

- Los préstamos se guardan en la base de datos local. **BREAKING**: desaparecen los datos de demostración y la app empieza sin préstamos.
- El formulario de préstamo suma "día de pago" (obligatorio) y "próxima cuota número" (opcional, por defecto 1). Con ellos se calculan el número de cuota, el vencimiento y el estado de pago.
- Pagar una cuota registra un gasto en los movimientos y actualiza el préstamo en una sola operación. El panel de pago sugiere el saldo posterior y permite corregirlo.
- Todos los pagos usan el grupo reservado "Préstamo", disponible en el filtro del dashboard y en ningún otro selector.
- Nueva acción "Cerrar préstamo": eliminación lógica que conserva el préstamo y sus pagos.
- **BREAKING**: "Eliminar" borra el préstamo y también sus movimientos, mostrando antes qué se va a perder.
- La lista suma una sección "Cerrados", con detalle en solo lectura, y un estado vacío.
- El resumen cuenta bancos distintos, no préstamos.

## Capabilities

### New Capabilities
- `loan-lifecycle`: reglas de un préstamo guardado: persistencia, calendario de cuotas, estado de pago, registro de pagos como movimientos, grupo reservado, cierre y eliminación.

### Modified Capabilities
- `loans-view`: datos reales, campos nuevos del formulario, sección de cerrados, estado vacío y totales.
- `loan-detail`: pago, edición y eliminación reales; acción de cerrar y detalle en solo lectura.
- `dashboard-movement-filters`: el filtro por grupo ofrece además "Préstamo".
- `database-settings`: el borrado de la base advierte que también se pierden los préstamos.

## Impact

- Base de datos: migración 005 (tabla `loan`; columnas `loan_id` e `installment_number` en `movement`).
- Dominio: entidad `Loan`, repositorio y servicio de préstamos; renombrar un grupo no debe afectar pagos de préstamos.
- UI: view models de préstamos, formulario de préstamo y de pago, tarjeta de detalle, lista, diálogo de confirmación, insignia de estado.
- Se elimina `ui/loans/viewmodel/loans.mock.ts` y su prueba.
- Sin dependencias nuevas.

## Fuera de alcance

- Reabrir un préstamo cerrado.
- Deshacer o borrar un pago individual.
- Calcular intereses, o recordatorios y notificaciones de vencimiento.
