# Design

## Context

Ver `proposal.md` para la motivación y `specs/` para el comportamiento. Estado actual relevante:

- La UI de préstamos lee `ui/loans/viewmodel/loans.mock.ts`. No hay entidad, repositorio ni tabla.
- La tabla de transacciones es `movement` (`group_name` y `kind` obligatorios; `amount > 0`). El grupo se guarda por nombre, y `SqliteGroupRepository.update` renombra los movimientos que coincidan.
- `Movement.register` exige una categoría del mismo tipo y un grupo; el id lo da `MovementRepository.nextId()`.
- `StorageService.transaction` ejecuta varias sentencias de forma atómica. La base abre con `foreign_keys = ON`.
- `LoansPage` sigue viva debajo del detalle empujado, así que no se vuelve a crear al regresar.

## Goals / Non-Goals

**Goals:**
- Un agregado `Loan` que contenga las reglas de calendario, estado, pago y cierre.
- Que los pagos sean movimientos normales, sin una segunda tabla de pagos.

**Non-Goals:**
- Eventos de dominio, caché de préstamos o paginación del historial.
- Ver lo listado en "Fuera de alcance" de la propuesta.

## Decisions

### 1. Modelo de dominio

```
 Loan (raíz)                         LoanPayment (value object, leído de movement)
   id, bank, label                     installmentNumber, amount, paidAt
   pending: Money
   installment: Money
   dueDay (1..31)
   nextInstallment, nextDueOn
   closedOn?
   --
   register()  edit()  pay()  close()  statusOn(today)
```

- `Loan` es inmutable: cada operación devuelve un `Result` con el nuevo préstamo, como `MonthlyService.create`.
- `pay(balanceAfter)` devuelve el préstamo avanzado y el número y valor pagados. El servicio arma el movimiento.
- `LoanStatus` (`current | pending | overdue | closed`) pasa al dominio; `loan-card` lo importa y solo conserva el texto y el color.
- El estado no se guarda: se deriva de la fecha. Guardarlo exigiría un proceso que lo actualice.
- El vencimiento se recalcula desde `dueDay` en cada avance. Sumar un mes a la fecha anterior perdería el día 31 tras febrero.

Alternativa descartada: que los pagos sean parte del agregado. Cargarlos no hace falta para ninguna regla salvo "la próxima cuota supera a la última pagada", que el servicio consulta y pasa a `edit()`.

### 2. Migración `005-loans.ts`

```sql
CREATE TABLE loan (
  id TEXT PRIMARY KEY NOT NULL,
  bank TEXT NOT NULL,
  label TEXT NOT NULL,
  pending INTEGER NOT NULL CHECK (pending >= 0),
  installment INTEGER NOT NULL CHECK (installment > 0),
  due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
  next_installment INTEGER NOT NULL CHECK (next_installment >= 1),
  next_due_on TEXT NOT NULL,          -- YYYY-MM-DD
  created_at INTEGER NOT NULL,
  closed_at INTEGER
);
ALTER TABLE movement ADD COLUMN loan_id TEXT REFERENCES loan (id);
ALTER TABLE movement ADD COLUMN installment_number INTEGER;
CREATE UNIQUE INDEX movement_loan_installment
  ON movement (loan_id, installment_number) WHERE loan_id IS NOT NULL;
```

- `next_due_on` es texto porque es una fecha sin hora; un instante cambiaría de día al cambiar de zona horaria.
- La clave foránea no lleva `ON DELETE CASCADE`: el borrado de pagos es explícito en la misma transacción.
- Alternativa descartada: tabla `loan_payment` que apunte a `movement`. Duplica fecha y valor para guardar dos columnas.

### 3. Repositorio y servicio

- `LoanRepository` (`core/repositories/loan/`, contrato + sqlite + mock): `all`, `byId`, `paymentsOf`, `add`, `update`, `recordPayment(loan, movement, number)`, `remove(id)`, `nextId`. Responde `Result` y no cachea.
- `recordPayment` y `remove` usan `StorageService.transaction`. El repositorio de préstamos escribe en `movement`: es la única forma de que ambas escrituras sean atómicas. El SQL de inserción se comparte desde `core/models/movement.model.ts` para no duplicarlo.
- La doble confirmación se evita en dos niveles: bandera `submitting` en el view model e índice único en la base.
- `LoanService` (`core/services/loan/`) orquesta, valida el texto de los formularios y expone una señal `revision` que sube con cada escritura. Los view models releen cuando cambia `revision` o `DatabaseGeneration`.
- El mock arranca con los tres préstamos del mock actual, con fechas relativas a hoy, y agrega los pagos a `MovementRepository`. La implementación real arranca vacía.

Alternativa descartada: eventos de dominio entre `Loan` y `Movement`. Aceptarían un estado intermedio que el spec prohíbe.

### 4. Grupo y categoría reservados

- Constantes en `core/constants/loan-payment.ts`: el grupo "Préstamo" y la categoría de gasto "Préstamos" (ícono `account_balance`). Ninguna entra en `movementCategories` ni en `movement_group`, así que no aparecen en el formulario manual ni en Ajustes.
- El movimiento de un pago se crea con `Movement.register`: concepto "Cuota #N", detalle el banco.
- `LedgerService` expone los nombres filtrables (grupos más el reservado, sin repetir); `groups()` no cambia.
- `CatalogService.saveGroup` y `OnboardingViewModel.addGroup` rechazan el nombre reservado, comparando sin mayúsculas ni tildes. Un grupo homónimo preexistente puede guardarse sin cambiar de nombre.
- `SqliteGroupRepository.update` renombra solo movimientos con `loan_id IS NULL`.
- Alternativa descartada: sembrar el grupo como fila. Obliga a proteger borrado y renombrado y altera la regla "al menos un grupo".

### 5. Presentación

Sin componentes nuevos: se amplían los existentes.

| Componente | Cambio |
|---|---|
| `status-badge` (átomo) | tono `neutral` para "Cerrado" |
| `loan-form` | campos día de pago y próxima cuota (teclado numérico) |
| `payment-form` | campo "Saldo después del pago", error y estado ocupado |
| `loan-detail-card` | acción "Cerrar préstamo"; modo solo lectura |
| `loan-list` | sección "Cerrados" y estado vacío |
| `confirm-dialog` | filas opcionales etiqueta/valor |
| `detail-header` | ya admite ocultar editar con `editable` |

`LoanDetailViewModel` lleva un estado `loading | ready | missing | error` para no mostrar "no encontrado" mientras lee.

## Risks / Trade-offs

- [Un pago registrado por error solo se revierte eliminando el préstamo] → Fuera de alcance por decisión; el panel de pago pide confirmación.
- [Eliminar cambia saldos de meses pasados] → El diálogo lo dice y existe "Cerrar préstamo".
- [Un grupo propio llamado "Préstamo" se mezcla con los pagos en el filtro] → Aceptado; renombrarlo los separa.
- [Un saldo editado de $0 a un valor mayor conserva un vencimiento antiguo y aparece en mora] → El usuario ajusta la próxima cuota al editar; el vencimiento solo avanza con pagos.
- [`dashboard-movement-filters` aún exige una barra con solo "Inicio" y "Ajustes", lo que contradice `loans-view`] → Es previo a este cambio y no se toca aquí.

## Migration Plan

La migración 005 solo agrega una tabla, dos columnas anulables y un índice; los datos existentes no se transforman. No hay vuelta atrás de esquema: una versión anterior de la app no se publica sobre una base en versión 5.
