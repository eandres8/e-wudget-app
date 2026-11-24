## 1. Dominio (skill `domain-driven-design`)

- [x] 1.1 Añadir a `core/utils/calendar.ts` los helpers de fecha que necesite `Period` (inicio del mes, mes siguiente/anterior, nombre del mes en español), manteniendo `date-fns` solo ahí
- [x] 1.2 Crear `core/entities/period.ts` (`of`, `previous`, `next`, `isCurrent`, `isBefore`, `isAfter`, `start`, `end`, `label`) con `period.test.ts` (cambio de año, rango `[start, end)`, etiqueta)
- [x] 1.3 Crear `core/entities/movement-filter.ts` (`none`, `activeCount`, `matches`) con `movement-filter.test.ts`
- [x] 1.4 Cambiar `BalanceSummary` a `{ income, expense }` con `net` y eliminar `total`; ajustar `money`/`movement` tests que lo usen

## 2. Datos

- [x] 2.1 Reemplazar en `MovementRepository` `recent` y `balance` por `inPeriod(period, filter)`, `summary(period, filter)` y `firstPeriod()`
- [x] 2.2 Implementar las tres operaciones en `sqlite-movement.repository.ts` (rango de `occurred_at`, filtros opcionales de `kind` y `group_name`, `MIN(occurred_at)`) y cubrirlas en `sqlite-movement.repository.test.ts`
- [x] 2.3 Reescribir `mock-movement.repository.ts` con las mismas operaciones y un seed anclado por mes (mes actual y meses anteriores, días ≤ 28)
- [x] 2.4 Exponer en `LedgerService` `movementsIn`, `summaryOf` y `firstPeriod` y actualizar `ledger.service.test.ts` (incluye `registerMovement` con los nuevos métodos)

## 3. Estado de sesión y view models

- [x] 3.1 Crear `ui/dashboard/viewmodel/dashboard-session.view-model.ts` (`providedIn: 'root'`, período inicial = mes actual, filtro inicial = ninguno, `previousPeriod`, `nextPeriod`, `goTo`, `goToCurrent`, `apply`, `clearFilters`, `canGoPrevious`, `canGoNext`, topes superior e inferior) con su test, incluido el estado inicial en apertura en frío
- [x] 3.2 Crear `ui/dashboard/viewmodel/filters.view-model.ts` (borrador, `open`, `apply`, `close`, `clear`, lugares desde `LedgerService.groups()`) con su test (aplicar vs descartar)
- [x] 3.3 Reescribir `dashboard.view-model.ts` sobre la sesión: recarga de movimientos y resumen al cambiar período o filtro, descarte de respuestas obsoletas, neto/ingresos/egresos formateados, etiqueta del período, `registerMovement` que vuelve al mes actual conservando filtros; eliminar `RECENT_LIMIT`
- [x] 3.4 Cargar `firstPeriod` al iniciar y tras registrar un movimiento

## 4. Componentes (skill `atomic-design-fundamentals`)

- [x] 4.1 Molécula `period-stepper` (flecha anterior, etiqueta con chevron, flecha siguiente, `disabled` por flecha) con test
- [x] 4.2 Molécula `month-grid` (12 meses, seleccionado, deshabilitados por rango) con test
- [x] 4.3 Organismo `period-picker`: stepper, panel con año, flechas de año, `month-grid`, "Ir al mes actual" y "Cerrar"; apertura y cierre con `LayoutAnimation.animate()` de `@ng-native/device`; con test (elegir mes, mes actual, cerrar, topes)
- [x] 4.4 Organismo `movement-filters` con `segmented-toggle` para el tipo y `selectable-row` para el lugar, y botones "Limpiar" y "Aplicar filtros"; con test
- [x] 4.5 Reducir `quick-actions` a "Registrar" y "Filtros" con badge de filtros activos; quitar los outputs `services`, `invoice` y `analytics`; actualizar su test
- [x] 4.6 Adaptar `balance-card`: valor principal = neto, rótulo "Balance de {mes}", píldora con el período, signo negativo cuando corresponda; actualizar su test
- [x] 4.7 Adaptar `recent-movements` (o renombrar a `period-movements`): contador, "Limpiar filtros" condicional, estado vacío; actualizar su test

## 5. Página del dashboard

- [x] 5.1 Recomponer `dashboard.page.html` y `dashboard.page.ts`: `balance-card`, `quick-actions`, `period-picker`, lista del período, `bottom-sheet` de registro y `bottom-sheet` de filtros; el bottom nav no cambia
- [x] 5.2 Actualizar `dashboard.page.test.ts`: tarjeta con el neto del mes, navegar de mes, tope superior y inferior, aplicar vs descartar filtros, badge, "Limpiar filtros", estado vacío, registrar vuelve al mes actual, conservar el estado al destruir y recrear la página

## 6. Verificación

- [x] 6.1 Ejecutar `npm test` y `npm run typecheck` sin errores
- [ ] 6.2 Probar en el simulador iOS (`npm run ios`): animación del panel que empuja la lista, sheet de filtros, ir a Ajustes y volver conserva mes y filtros, y reinicio en frío abre en el mes actual
- [ ] 6.3 Preguntar al usuario si quiere activar `layoutAnimations` para Android en `app.json` (requiere `expo prebuild`) antes de tocar la configuración
