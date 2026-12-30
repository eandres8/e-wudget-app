# Tasks

## 1. Base de datos

- [x] 1.1 Crear `database/migrations/009-movement-service.ts` (design, decisión 1) y añadirla al final de `migrations/index.ts`; verificar en `migrations.test.ts` que subir de la versión 8 conserva movimientos, etiquetas y pagos de préstamos sin servicio
- [x] 1.2 Verificar en `migrations.test.ts`, con `foreign_keys = ON`, que borrar un servicio deja sus movimientos con `service_id` nulo y que un servicio inexistente se rechaza

## 2. Dominio y datos

- [x] 2.1 Añadir el servicio a `Movement` y `MovementRegistration` (decisión 2; skill `domain-driven-design`); verificar con test el enlace, el detalle por defecto y el rechazo en un ingreso
- [x] 2.2 Actualizar `movement.model.ts` y `movementInsert`; verificar en `sqlite-repositories.test.ts` que el enlace se guarda y se lee, y que el pago de un préstamo se sigue guardando igual
- [x] 2.3 Añadir `servicePayments()` al contrato, a SQLite y al mock de movimientos (decisión 3); verificar con test que agrupa, ordena y excluye los movimientos sin enlace
- [x] 2.4 Aceptar `service` en `LedgerService.registerMovement`; verificar con test un egreso con servicio, uno sin él y un ingreso con servicio, que falla como `Result`

## 3. Formulario

- [x] 3.1 Crear `shared/molecules/chip-select` (skill `atomic-design-fundamentals`, `.html` si pasa de 10 líneas); verificar con test elegir, cambiar, quitar y mostrar el `hint`
- [x] 3.2 Añadir el campo a `movement-form` después de la categoría; verificar con test que solo aparece en egresos y con servicios disponibles
- [x] 3.3 Conectar `RegisterMovementViewModel` y la página de Inicio (decisión 4); verificar con test la recarga al abrir, la limpieza al cambiar a ingreso, al guardar y al borrar el servicio, la invitación por categoría y que un fallo al leer servicios no impide registrar

## 4. Verificación

- [x] 4.1 Borrar `node_modules/.vitest-cache`, ejecutar `npm test` y `npm run typecheck` sin errores
- [x] 4.2 En el simulador, sobre una base existente: registrar un egreso con servicio, ver su nombre en la lista, borrar el servicio en Ajustes y comprobar que el movimiento y los totales siguen igual
