## Why

El dashboard solo muestra el saldo total y los 5 movimientos más recientes: no se puede consultar un mes anterior ni acotar la lista por tipo o lugar. El diseño `resources/dashboard-v2.html` resuelve esto con navegación por mes/año y un panel de filtros, y la app ya tiene el historial suficiente para necesitarlo.

## What Changes

- La tarjeta de resumen pasa a mostrar el **neto del período visible** (ingresos − egresos) con el rótulo "Balance de {mes}", respetando los filtros aplicados. **BREAKING**: el saldo total acumulado deja de mostrarse en el dashboard.
- Las acciones bajo la tarjeta pasan de 4 (Registrar, Servicios, Factura, Análisis) a 2: **Registrar** y **Filtros**, esta con un badge con la cantidad de filtros activos.
- Nuevo selector de período: flechas de mes anterior/siguiente y un panel de mes/año que se abre empujando la lista con una animación de layout. El tope superior es el mes actual y el inferior es el mes del primer movimiento registrado.
- Nuevo bottom sheet de filtros (tipo de movimiento y lugar) con botones **Limpiar** y **Aplicar**. Los cambios se editan en un borrador que se descarta al cerrar sin aplicar.
- La lista pasa de "5 recientes" a **todos los movimientos del período**, con contador, "Limpiar filtros" y estado vacío.
- El período y los filtros se conservan solo en memoria durante la sesión, fuera de la pantalla, para sobrevivir a la navegación a Ajustes. Al abrir la app sin nada cargado, el estado inicial es el mes actual sin filtros.
- Tras registrar un movimiento, el dashboard vuelve al mes actual conservando los filtros.
- El bottom nav no cambia.
- Dominio y datos: value objects `Period` y `MovementFilter`; `MovementRepository` consulta por período y filtro (`inPeriod`, `summary`, `firstPeriod`) y reemplaza `recent` y `balance`; el mock se ancla por mes.

## Capabilities

### New Capabilities

- `dashboard-period-navigation`: período visible del dashboard, selector de mes/año con sus topes, estado de sesión y tarjeta de resumen del período.
- `dashboard-movement-filters`: acciones rápidas, bottom sheet de filtros con borrador y "Aplicar", y lista de movimientos del período con contador, limpieza y estado vacío.

### Modified Capabilities

<!-- Ninguna: no existe un spec previo del dashboard. -->

## Impact

- Código: `src/app/ui/dashboard` (página, view models, nuevo servicio de sesión), `src/app/core/entities` (`Period`, `MovementFilter`, `BalanceSummary`), `src/app/core/repositories/movement` (puerto, SQLite y mock), `src/app/core/services/ledger`, `src/app/core/utils/calendar.ts`, y los organismos `balance-card`, `quick-actions`, `recent-movements` más nuevos `period-picker` y `movement-filters` en `src/app/shared`.
- Dependencias: usa `LayoutAnimation` de `@ng-native/device`, ya instalado. En Android la animación exige `layoutAnimations: true` en el plugin `@ng-native/metro` y un `expo prebuild`; sin eso degrada a un salto, sin romper nada.
- Tests: se actualizan los de la página del dashboard, `ledger.service` y `sqlite-movement.repository`; se añaden los de `Period`, `MovementFilter`, la sesión y los nuevos componentes.
