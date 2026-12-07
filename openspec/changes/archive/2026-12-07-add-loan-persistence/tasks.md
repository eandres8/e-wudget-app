# Tasks

Seguir `AGENTS.md`: MVVM, `Result`, skills `domain-driven-design` (dominio) y `atomic-design-fundamentals` (componentes), `.html` aparte si el template supera 10 líneas. Cada grupo termina con `npm test` y `npm run typecheck` en verde.

## 1. Base de datos

- [x] 1.1 Crear `database/migrations/005-loans.ts` (design §2) y agregarla a `migrations/index.ts`; verificar en `migrations.test.ts` que una base en versión 4 con movimientos los conserva con `loan_id` nulo, actualizando el conteo de la prueba "applies only the missing migrations"
- [x] 1.2 Verificar con pruebas que el índice único rechaza repetir `(loan_id, installment_number)` y admite varios movimientos sin préstamo

## 2. Dominio

- [x] 2.1 Agregar a `core/utils/calendar.ts` el vencimiento por día de pago (ajustado al fin de mes), el formato `05 Dic 2026` y la conversión `YYYY-MM-DD`; verificar con pruebas el mes corto, el cambio de año y "hoy"
- [x] 2.2 Crear `core/entities/loan.ts` con `register`, `edit`, `pay`, `close` y `statusOn`, y `LoanPayment`; verificar con pruebas los escenarios de calendario, estado, saldo en cero y préstamo cerrado de `loan-lifecycle` y la edición de `loan-detail`
- [x] 2.3 Crear `core/constants/loan-payment.ts` (grupo y categoría reservados, comparación sin mayúsculas ni tildes); verificar con una prueba que no está en `movementCategories`

## 3. Repositorio y servicio

- [x] 3.1 Crear `core/models/loan.model.ts` y compartir la sentencia de inserción de movimientos desde `movement.model.ts`; verificar que las pruebas del repositorio de movimientos siguen pasando
- [x] 3.2 Crear `core/repositories/loan/` (contrato y sqlite); verificar con pruebas sobre base en memoria el alta, la lectura, y que `recordPayment` y `remove` no dejan cambios parciales cuando una sentencia falla
- [x] 3.3 Crear el mock con los tres préstamos de demostración y registrar ambas implementaciones en `core.providers.ts`; verificar que los pagos del mock aparecen en `MovementRepository`
- [x] 3.4 Crear `core/services/loan/loan.service.ts` con validaciones, armado del movimiento y señal `revision`; verificar con pruebas que un pago crea el gasto "Cuota #N" en el grupo "Préstamo" y que un fallo no sube `revision`

## 4. Grupo reservado

- [x] 4.1 Rechazar el nombre en `CatalogService.saveGroup` y `OnboardingViewModel.addGroup`; verificar ambos con pruebas, incluida la edición de un grupo homónimo sin cambiar de nombre
- [x] 4.2 Limitar el renombrado de `SqliteGroupRepository.update` a movimientos sin préstamo; verificar con una prueba que un pago conserva "Préstamo"
- [x] 4.3 Ofrecer "Préstamo" sin duplicados en el filtro del dashboard; verificar en `filters.view-model.test.ts` y que "Nuevo Movimiento" no lo muestra

## 5. Componentes compartidos

- [x] 5.1 Mover `LoanStatus` al dominio y agregar "Cerrado" con tono `neutral` en `status-badge` y `loan-card`; verificar en sus pruebas
- [x] 5.2 Agregar día de pago y próxima cuota a `loan-form`; verificar en su prueba el orden y el enlace de los campos
- [x] 5.3 Agregar saldo posterior, error y estado ocupado a `payment-form`; verificar que ocupado no emite una segunda confirmación
- [x] 5.4 Agregar "Cerrar préstamo" y el modo solo lectura a `loan-detail-card`; verificar qué acciones muestra cada modo
- [x] 5.5 Agregar la sección "Cerrados" y el estado vacío a `loan-list`; verificar ambos en su prueba
- [x] 5.6 Agregar filas etiqueta/valor a `confirm-dialog`; verificar que sin filas se ve como antes

## 6. Vistas

- [x] 6.1 Conectar `LoansViewModel` y `loans.page` a `LoanService` (totales, bancos distintos, cerrados, error, recarga por `revision` y `DatabaseGeneration`); verificar los escenarios de `loans-view`
- [x] 6.2 Hacer que `LoanFormViewModel` guarde alta y edición, conservando lo escrito si falla; verificar en `loan-form.view-model.test.ts`
- [x] 6.3 Conectar `LoanDetailViewModel` y `loan-detail.page` a lectura, pago, cierre y eliminación, con estado de carga; verificar los escenarios de `loan-detail` y que la lista se actualiza al volver
- [x] 6.4 Borrar `loans.mock.ts` y su prueba y adaptar `app.routes.test.ts`; verificar que no quedan referencias a `MOCK_LOANS`
- [x] 6.5 Mencionar los préstamos en el aviso de borrado de la base en Ajustes (modal y tarjeta); verificar en `settings.page.test.ts`

## 7. Verificación integral

- [x] 7.1 En un simulador, crear un préstamo, pagar una cuota, verla en Inicio con el filtro "Préstamo", cerrar el préstamo, eliminar otro y reiniciar la app; verificar que los datos coinciden con los specs
