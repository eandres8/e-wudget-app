# Tasks

## 1. Átomos y moléculas

- [x] 1.1 Crear `status-badge` en `shared/atoms/status-badge/` (`.ts` y `.test.ts`) con los estados `current`, `pending` y `overdue` → textos "Al día", "Pendiente", "En mora" y colores `success`, `warning`, `danger`. Verificar: el test renderiza los tres estados y comprueba el texto de cada uno con `getByText`.
- [x] 1.2 Crear `loan-card` en `shared/molecules/loan-card/` (`.ts`, `.html`, `.test.ts`) con inputs `bank`, `label` (opcional), `pending`, `installment` y `status`, usando `icon-badge` y `status-badge`. Verificar: el test comprueba que con label aparece bajo el banco y que sin label no se dibuja esa línea.
- [x] 1.3 Crear `add-loan-banner` en `shared/molecules/add-loan-banner/` (`.ts`, `.test.ts`): el acceso punteado "Registrar nuevo préstamo", con salida `press`. Verificar: el test pulsa el botón por rol y recibe el evento.

## 2. Organismos

- [x] 2.1 Crear `page-header` en `shared/organisms/page-header/` (`.ts`, `.html`, `.test.ts`) con `title`, `hasNotifications` y salida `notificationsPress`: perfil a la izquierda, título al centro, campana a la derecha, lados de igual ancho. Verificar: el test comprueba el título, la campana por su `accessibilityLabel` "Notificaciones" y que el punto aparece solo con `hasNotifications`.
- [x] 2.2 Crear `loan-summary` en `shared/organisms/loan-summary/` (`.ts`, `.html`, `.test.ts`): saldo total, cuota mensual total, entidades y la insignia "N activos", con singular y plural. Verificar: el test cubre 3 préstamos y 1 préstamo ("1 activo", "1 banco").
- [x] 2.3 Crear `loan-list` en `shared/organisms/loan-list/` (`.ts`, `.html`, `.test.ts`): cabecera "Préstamos a mi nombre" con "Nuevo", las `loan-card` y el `add-loan-banner`; salida `add`. Verificar: el test comprueba que se dibuja una tarjeta por fila y que "Nuevo" y el banner emiten `add`.
- [x] 2.4 Crear `loan-form` en `shared/organisms/loan-form/` (`.ts`, `.html`, `.test.ts`) con banco, label (con ayuda "Opcional"), valor pendiente y cuota en ese orden, `[(...)]` por campo, mensaje de error y botones "Guardar Préstamo" y "Cancelar". Verificar: el test comprueba el orden de los campos, que el error se muestra con `role="alert"` y que ambos botones emiten sus salidas.

## 3. Vista y ViewModel

- [x] 3.1 Crear `LoanFormViewModel` en `ui/loans/viewmodel/` con `visible`, `error`, `bank`, `label`, `pending`, `installment`, `open()`, `close()` y `submit()`: vacíos en banco, pendiente o cuota → error y panel abierto; válido → limpia y cierra sin agregar nada; label vacío no es error. Verificar: tests de los cuatro escenarios del spec (campos obligatorios, label vacío, guardar válido, cancelar).
- [x] 3.2 Crear `LoansViewModel` con las filas fijas (un préstamo por estado, con los montos del template) y `summary` calculado con `Money.plus`. Verificar: test de que los totales dan $24.650.000, $1.120.000 y 3 entidades, y que cambiar la lista a una fila da "1 activo" y "1 banco".
- [x] 3.3 Crear `loans-page` en `ui/loans/view/loans-page/` (`.ts`, `.html`, `.test.ts`) con `dashboard-template`, `page-header`, `loan-summary`, `loan-list` y `bottom-sheet` con `loan-form`; selector sin prefijo `app-` y `host: { style: 'flex: 1' }`. Verificar: el test renderiza la página, abre el panel con "Nuevo", lo cierra con "Cancelar" y comprueba que la lista no cambió tras guardar.

## 4. Navegación

- [x] 4.1 Agregar `Préstamos` (`/prestamos`, ícono `account_balance`) a `NAV_ITEMS` entre Inicio y Ajustes, y la ruta hija `prestamos` en `app.routes.ts`. Verificar: test de `BottomNav` o del shell con el orden Inicio, Préstamos, Ajustes y la pestaña activa al navegar a `/prestamos`.

## 5. Integración

- [x] 5.1 Ejecutar `npm run typecheck` y `npm test`. Verificar: ambos terminan sin errores.
- [x] 5.2 Abrir la app en simulador (`npm run ios` o `npm run android`), navegar a Préstamos y comparar con `resources/loans.html`: encabezado, tres insignias, resumen y panel con label bajo el banco. Verificar: el usuario valida el diseño antes de iniciar la etapa 2.

## Workflow follow-up

- Archivar este change cuando el usuario apruebe el diseño en el simulador.
- Abrir el change de la etapa 2 (dominio, repositorio, migración v5, estado derivado y registro de pago).
