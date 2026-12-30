# Design

## Context

Ver `proposal.md`. Estado actual relevante:

- `movement.loan_id` (migración 005) ya enlaza un movimiento con lo que paga. Es un parámetro de `movementInsert`, no un dato de la entidad.
- `Movement` no guarda la categoría: solo su ícono y, como `detail` por defecto, su nombre.
- La base se abre con `PRAGMA foreign_keys = ON`, así que borrar un servicio referenciado falla si la clave no dice qué hacer.
- `RegisterMovementViewModel` recarga las etiquetas en cada `open()` y descarta las marcas que ya no existen.
- "Arriendo" es un servicio predefinido cuya categoría natural es "Vivienda", así que la categoría no determina el servicio.

## Goals / Non-Goals

**Goals:** que `ServicePaymentEstimate.from()` pueda recibir pagos reales sin cambios.

**Non-Goals:** deducir el servicio a partir del concepto; adelantar infraestructura de avisos.

## Decisions

### 1. Columna `service_id` con `ON DELETE SET NULL`

Migración `009-movement-service.ts` (`to: 9`):

```sql
ALTER TABLE movement ADD COLUMN service_id TEXT REFERENCES monthly_service (id) ON DELETE SET NULL;
CREATE INDEX movement_service ON movement (service_id, occurred_at) WHERE service_id IS NOT NULL;
```

El esquema garantiza la regla de borrado y `SqliteServiceRepository.remove` no cambia. SQLite admite `ADD COLUMN` con `REFERENCES` porque el valor por defecto es `NULL`.

- Alternativa descartada: una tabla de enlace. Un movimiento paga como máximo un servicio.
- Alternativa descartada: usar etiquetas. El usuario las renombra y borra libremente, y consumiría una de las tres.

### 2. El servicio es parte de `Movement`

`MovementRegistration` recibe `service?: MonthlyService` y la entidad expone `serviceId?: string`. `Movement.register` rechaza un ingreso con servicio y usa el nombre del servicio como `detail` cuando no se da otro.

Difiere de `loan_id` a propósito: el pago de una cuota lo crea la app dentro de una transacción del préstamo; aquí lo decide el usuario y hay una regla de dominio que proteger. `movementInsert` toma `serviceId` de la entidad.

### 3. Lectura de pagos

`MovementRepository.servicePayments(): Promise<Result<ReadonlyMap<string, readonly ServicePayment[]>>>`, agrupados por id de servicio y del más reciente al más antiguo. Una sola consulta sirve para todos los servicios, que es como la usará `add-local-notifications`. `ServicePayment` ya existe en `service-payment-estimate.ts`.

En este cambio solo la consumen las pruebas. Se incluye aquí porque pertenece al enlace y permite verificar el historial de extremo a extremo.

### 4. Formulario

- `RegisterMovementCommand` recibe `service?: MonthlyService`.
- `RegisterMovementViewModel` lee los servicios con `CatalogService.services()` en `open()`, junto a las etiquetas, y aplica la misma limpieza de elecciones inexistentes. Si la lectura falla, el campo no aparece y el movimiento se puede registrar.
- Molécula nueva `shared/molecules/chip-select`: elección única y opcional sobre `choice-chip`, con `[options]`, `[(selected)]` y `hint`. `tag-picker` es de elección múltiple con límite; mezclarlos complicaría ambos.
- El campo va después de la categoría, porque la invitación depende de ella. El view model calcula la invitación a partir de los ids `utilities` y `housing`.

## Risks / Trade-offs

- [El movimiento se fecha al registrarlo; anotar tarde un pago corre la estimación] → Aceptado. Elegir la fecha es otro cambio.
- [Un enlace equivocado no se puede corregir, porque los movimientos no se editan] → El servicio nunca se elige solo y su nombre queda visible en la lista.
- [El historial empieza vacío] → Un solo pago basta para estimar el mes siguiente.
- [Renombrar un servicio no cambia el detalle de los movimientos anteriores] → Aceptado: es lo que se registró. El enlace es por id y no se pierde.

## Migration Plan

La migración 9 solo añade una columna y un índice, sin transformar datos. No hay reversión: una versión anterior de la app no debe abrir una base en versión 9, como con las migraciones previas.
