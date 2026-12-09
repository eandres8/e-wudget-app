# Tasks

Seguir `AGENTS.md`: MVVM, `Result`, skills `domain-driven-design` (dominio) y `atomic-design-fundamentals` (componentes), `.html` aparte si el template supera 10 líneas. Cada grupo termina con `npm test` y `npm run typecheck` en verde. Tras editar un `.html`, borrar `node_modules/.vitest-cache` antes de probar.

## 1. Base de datos

- [x] 1.1 Crear `database/migrations/006-loan-origin.ts` (design §3), agregarla a `migrations/index.ts` y nombrar las columnas en las dos pruebas que insertan en `loan` por posición; verificar en `migrations.test.ts` que un préstamo en versión 5 se conserva con `principal` y `term` nulos

## 2. Dominio

- [x] 2.1 Crear `core/entities/loan-amortization.ts` (design §1); verificar con pruebas todos los escenarios de `loan-amortization`, además de plazo 1
- [x] 2.2 Agregar `origin` y `projection()` a `Loan`; verificar con pruebas que el alta lo exige, que la edición permite seguir sin él solo si no lo tenía y que un préstamo cerrado no proyecta
- [x] 2.3 Agregar el formato de porcentaje (`13,94 %`) en `core/utils`; verificar con pruebas el redondeo y el cero

## 3. Persistencia y servicio

- [x] 3.1 Leer y escribir `principal` y `term` en `loan.model.ts` y `sqlite-loan.repository.ts`; verificar con pruebas el ida y vuelta, con y sin origen
- [x] 3.2 Dar origen a los préstamos del mock (design §4); verificar que sus pruebas siguen pasando
- [x] 3.3 Agregar desembolso y plazo a `LoanDraft` en `LoanService`; verificar con pruebas los mensajes de campos faltantes, datos a medias, plazo fuera de rango y cuota que no cubre el desembolso

## 4. Componentes compartidos

- [x] 4.1 Agregar los dos campos a `loan-form`; verificar en su prueba el orden y el enlace
- [x] 4.2 Crear `shared/organisms/loan-projection`; verificar en su prueba las cifras, el aviso, el saldo en cero, la invitación y la cuota insuficiente

## 5. Vistas

- [x] 5.1 Conectar los campos nuevos en `LoanFormViewModel` y en las dos páginas; verificar el alta y la edición de un préstamo sin origen
- [x] 5.2 Mostrar la proyección en `LoanDetailViewModel` y `loan-detail.page`; verificar los escenarios de `loan-detail`, incluido que cambia después de pagar

## 6. Verificación integral

- [x] 6.1 En un simulador, abrir la app con un préstamo ya guardado, comprobar la invitación, completarlo, crear otro con los datos de ejemplo y pagar una cuota; verificar que las cifras coinciden con los specs
