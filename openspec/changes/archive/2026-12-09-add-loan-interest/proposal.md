# Proposal

## Why

La app guarda cuánto se debe y cuánto vale la cuota, pero no dice cuántas cuotas faltan ni cuánto cuesta el crédito. Con el valor desembolsado y el plazo pactado se puede estimar la tasa y mostrar lo que queda por pagar.

## What Changes

- El préstamo suma dos datos: "valor desembolsado inicial" y "plazo total en cuotas". Son obligatorios al crear.
- Los préstamos ya guardados siguen funcionando sin ellos y se pueden completar al editar.
- A partir del desembolso, el plazo y la cuota se estima la tasa mensual y la efectiva anual, con cuota fija.
- Con la tasa, la deuda actual y la cuota se calculan las cuotas pendientes, el interés por pagar y el reparto de la próxima cuota entre interés y abono a la deuda.
- El detalle de un préstamo abierto suma la sección "Proyección del crédito".
- Guardar se rechaza si la cuota por el plazo no alcanza a cubrir el desembolso.

## Capabilities

### New Capabilities
- `loan-amortization`: estimación de la tasa de un préstamo y de lo que falta por pagar, con sus casos sin resultado.

### Modified Capabilities
- `loan-lifecycle`: el préstamo guarda además el valor desembolsado y el plazo.
- `loans-view`: el formulario de alta pide los dos campos nuevos.
- `loan-detail`: sección de proyección y edición de los datos del crédito.

## Impact

- Base de datos: migración 006 (dos columnas anulables en `loan`).
- Dominio: nuevo value object de amortización; `Loan`, su modelo, repositorios y `LoanService`.
- UI: `loan-form`, un organismo nuevo para la proyección, view models y página de detalle.
- Sin dependencias nuevas.

## Fuera de alcance

- Que el usuario escriba la tasa que informa el banco.
- Seguros, cuotas de manejo u otros cargos dentro de la cuota.
- Tasa variable, tabla de amortización completa y simulador de abonos.
- Mostrar la proyección o sus totales en la lista de préstamos.
