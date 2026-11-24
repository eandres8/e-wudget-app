## Context

Ver `proposal.md` para el motivo y `specs/` para el comportamiento exigido.

Estado actual:
- `DashboardViewModel` está en los `providers` de `DashboardPage`: nace y muere con la página. Si el router destruye la página al ir a Ajustes, cualquier estado guardado ahí se pierde.
- `MovementRepository` solo expone `recent(limit)` y `balance()`. Este último calcula "el mes actual" con `startOfMonth(now())` dentro de la consulta SQL.
- `BalanceSummary` es `{ total, monthlyIncome, monthlyExpense }`.
- El mock de movimientos usa fechas relativas a `now` (hace 0 a 10 días): al cruzar un fin de mes los datos cambian de mes.
- Los movimientos guardan el grupo por nombre (`group_name`), no por id.
- `core/utils/calendar.ts` es el único archivo que importa `date-fns`.
- `<modal>` no tiene detents; `bottom-sheet` ya resuelve el panel inferior y se puede reutilizar.
- Una `transition` CSS no anima `height: auto`; la animación de layout correcta es `LayoutAnimation.animate()` de `@ng-native/device`.

## Goals / Non-Goals

**Goals:**
- Que período y filtros sean estado de dominio de la sesión, independiente de la vida de la página.
- Que la consulta de datos reciba el período y el filtro, en lugar de que el repositorio decida "el mes actual".
- Reutilizar `bottom-sheet`, `segmented-toggle`, `selectable-row`, `icon-button` y `chip` antes de crear piezas nuevas.

**Non-Goals:**
- Persistir período o filtros entre aperturas de la app.
- Paginación o virtualización de la lista (se renderiza el mes completo).
- Filtros adicionales (categoría, rango de montos, búsqueda de texto).
- Cambios al bottom nav ni a otras pantallas.
- Configurar Android para animar el layout (ver Riesgos).

## Decisions

### 1. `Period` y `MovementFilter` como value objects del dominio
`Period` (año, mes 1-12) vive en `core/entities/period.ts` con `of(moment)`, `previous()`, `next()`, `isCurrent(now)`, `isBefore/isAfter(other)`, `start`, `end` (rango `[start, end)`) y `label`. `MovementFilter` (`kind: 'all' | 'income' | 'expense'`, `group: string | undefined`) vive en `core/entities/movement-filter.ts` con `none`, `activeCount` y `matches(movement)`. Ambos son inmutables y se comparan por valor. Los cálculos de fechas se añaden a `core/utils/calendar.ts` para conservarlo como único punto de entrada a `date-fns`.

Alternativa descartada: pasar `{ year, month }` y `{ kind, group }` como objetos planos. Dispersaría las reglas (tope, siguiente, etiqueta) por la UI y los repositorios.

### 2. Estado de sesión en un servicio con `providedIn: 'root'`
`DashboardSessionViewModel` (`ui/dashboard/viewmodel/dashboard-session.view-model.ts`) guarda `period` y `filter` en signals y expone `previousPeriod()`, `nextPeriod()`, `goTo(period)`, `goToCurrent()`, `apply(filter)` y `clearFilters()`, además de `canGoPrevious` y `canGoNext`. `goTo` y los pasos ignoran cualquier período fuera de `[firstPeriod, currentPeriod]`.

El valor inicial es `Period.of(now())` y `MovementFilter.none`, calculado al crear el servicio en una apertura en frío. No se lee ni se escribe en disco, que cubre el requisito de que "sin nada cargado" el idle sea el mes actual.

Alternativa descartada: mantener el estado en `DashboardViewModel` y evitar que el router destruya la página (estrategia de reutilización de rutas). Acopla el requisito a la configuración del router y no sobrevive a otros cambios de navegación.

Si la app queda en segundo plano durante un cambio de mes, la selección guardada sigue siendo válida (nunca supera el mes actual). El tope superior se calcula con `now()` en cada lectura, así que el nuevo mes pasa a ser seleccionable sin reinicio.

### 3. Consultas por período y filtro en el repositorio
`MovementRepository` reemplaza `recent(limit)` y `balance()` por:
- `inPeriod(period, filter)`: movimientos del período, del más reciente al más antiguo.
- `summary(period, filter)`: `BalanceSummary` con `income` y `expense` del período.
- `firstPeriod()`: `Period | undefined`, el del movimiento más antiguo.

La implementación SQLite filtra con `occurred_at >= ? AND occurred_at < ?` y añade `AND kind = ?` y `AND group_name = ?` solo si el filtro lo pide; `firstPeriod` usa `MIN(occurred_at)`. `LedgerService` expone `movementsIn`, `summaryOf` y `firstPeriod`, y responde con `Result` como el resto. El resultado de `firstPeriod` se vuelve a consultar al registrar un movimiento, ya que el primero puede cambiar si la base estaba vacía.

`BalanceSummary` pasa a `{ income, expense }` con `net = income - expense`; se elimina `total`. El tipo de movimiento filtra a nivel de consulta, de modo que con "Ingresos" el egreso devuelto sea cero.

El mock implementa las mismas operaciones sobre su lista en memoria, aplicando `MovementFilter.matches` y el rango del `Period`.

### 4. Mock anclado por mes
El seed se define con fechas absolutas relativas al mes actual (`Period.of(now())` y sus anteriores), por ejemplo "día 1, 5, 12 y 20 del mes actual" y "día 3 y 15 del mes anterior", en lugar de "hace N días". Los tests no dependen del día en que se ejecuten, salvo por el día del mes de las fechas que se elijan: las fechas deben ser válidas en cualquier mes (día ≤ 28) y las del mes actual no deben quedar en el futuro respecto de `now()`; para cumplirlo, los tests que necesiten una fecha fija fijan `now()`.

### 5. Estado del panel de filtros: borrador separado
`FiltersViewModel` (`ui/dashboard/viewmodel/filters.view-model.ts`) guarda `visible` y un `draft` (`MovementFilter`). `open()` copia el filtro aplicado de la sesión al borrador; `apply()` lo confirma en la sesión y cierra; `close()` descarta; `clear()` limpia, aplica y cierra. Los lugares ofrecidos salen de `LedgerService.groups()` al abrir.

Alternativa descartada: aplicar cada selección al instante, como hace el mockup HTML. Contradice el requisito de "Aplicar" y recalcularía la lista en cada toque.

### 6. Carga reactiva del dashboard
`DashboardViewModel` depende de la sesión y recarga movimientos y resumen cuando cambian `period` o `filter`. Debe ignorar las respuestas de una carga anterior si el usuario cambió de período mientras tanto (se compara con el período/filtro vigente al resolver la promesa). `registerMovement()` llama a `session.goToCurrent()` y recarga.

### 7. Animación del panel de mes y año
`period-picker` abre el panel con `LayoutAnimation.animate(() => open.set(true))` y lo cierra de igual modo, con el panel como un hijo normal del flujo para que la lista quede debajo y se desplace. Se usa `LayoutAnimation` porque una `transition` de altura no funciona con `auto`. Fuera de un dispositivo (tests) `animate()` aplica el cambio sin animar.

Alternativa descartada: `transition` sobre una altura fija en px. Funciona en Android sin configuración, pero fija el tamaño del grid y se rompe con otros tamaños de fuente; queda como plan B si Android es prioritario.

### 8. Descomposición de componentes (atomic design)
- Moléculas: `period-stepper` (flecha, etiqueta con chevron, flecha; cada flecha con `disabled`) y `month-grid` (12 meses con deshabilitados).
- Organismos nuevos: `period-picker` (stepper + panel con año y `month-grid`) y `movement-filters` (contenido del sheet).
- Organismos modificados: `quick-actions` (2 acciones y badge), `balance-card` (neto, rótulo y período) y `recent-movements` (contador, "Limpiar filtros" y estado vacío; se puede renombrar a `period-movements`).
- `DashboardPage` compone todo y reutiliza `bottom-sheet` para el formulario de registro y para los filtros.

Los selectores no llevan prefijo `app-`. Los templates de más de 10 líneas van en un `.html` junto al `.ts`, y cada componente se agrupa con su `.test.ts`.

## Risks / Trade-offs

- [El saldo total acumulado deja de mostrarse (**BREAKING**)] → Es una decisión explícita del producto; si se echa en falta, puede volver como línea secundaria sin cambiar el modelo, ya que `summary` y un saldo acumulado son consultas separadas.
- [En Android `LayoutAnimation` no anima sin `layoutAnimations: true` en `@ng-native/metro` y un `expo prebuild`; en Expo Go no anima] → La interfaz degrada a un salto sin romperse. Tocar `app.json` es un cambio de configuración aparte que se confirma con el usuario antes de hacerlo.
- [Se renderiza el mes completo en un `scroll-view`] → Un mes típico es pequeño. Si crece, la lista puede pasar a `virtual-list`, pero anidada en el scroll de la página no funciona bien y exigiría rediseñar la plantilla.
- [Los filtros guardan el lugar por nombre, no por id] → Renombrar un grupo dejaría un filtro apuntando a un nombre inexistente. Como el filtro vive solo en la sesión y el nombre del movimiento tampoco cambia al renombrar, el efecto es un resultado vacío, que el estado vacío y "Limpiar filtros" resuelven.
- [Carreras al cambiar rápido de mes] → La carga ignora respuestas que no corresponden al período y filtro vigentes (decisión 6).
- [Tras registrar, un filtro puede ocultar el movimiento nuevo] → Es el comportamiento especificado: se conservan los filtros y el usuario puede limpiarlos.
