## Purpose

Define las acciones rápidas del dashboard, el panel de filtros por tipo y lugar con confirmación explícita, y la lista de movimientos del período con su contador, limpieza de filtros y estado vacío.

## Requirements

### Requirement: Acciones rápidas
Bajo la tarjeta de resumen, el dashboard SHALL ofrecer exactamente dos acciones: "Registrar" y "Filtros". "Registrar" SHALL abrir el formulario de nuevo movimiento. "Filtros" SHALL abrir el panel de filtros y mostrar un badge con la cantidad de filtros activos cuando esa cantidad sea mayor que cero. El tipo cuenta como un filtro y las etiquetas cuentan como un solo filtro, sin importar cuántas se elijan.

#### Scenario: Acciones disponibles
- **WHEN** el usuario ve el dashboard
- **THEN** ve las acciones "Registrar" y "Filtros"
- **AND** no ve "Servicios", "Factura" ni "Análisis"

#### Scenario: Badge sin filtros
- **WHEN** no hay filtros aplicados
- **THEN** el botón "Filtros" no muestra badge

#### Scenario: Badge con filtros
- **WHEN** hay aplicados un tipo y dos etiquetas
- **THEN** el botón "Filtros" muestra un badge con el número 2

### Requirement: Panel de filtros
El botón "Filtros" SHALL abrir un bottom sheet modal con dos bloques: tipo de movimiento ("Todos", "Ingresos", "Egresos"), de opción única, y etiquetas, de selección múltiple, con un botón por cada etiqueta del usuario y del sistema. Sin etiquetas elegidas, SHALL entenderse "Todas las etiquetas". Al abrirse, SHALL mostrar los filtros aplicados en ese momento.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Filtros"
- **THEN** se abre el panel con "Todos" seleccionado y ninguna etiqueta elegida si no hay filtros aplicados

#### Scenario: Lugares reales
- **WHEN** el usuario tiene las etiquetas "Casa" y "Comida" y abre el panel
- **THEN** las etiquetas ofrecidas son "Casa", "Comida", "Préstamos", "Tarjeta de Crédito" y "Cuota"

#### Scenario: Elegir varias etiquetas
- **WHEN** el usuario elige "Casa" y "Comida" en el panel
- **THEN** ambas aparecen seleccionadas a la vez

#### Scenario: Filtrar los pagos de préstamos
- **WHEN** el usuario aplica la etiqueta "Préstamos"
- **THEN** la lista y la tarjeta solo consideran los pagos de préstamos del período

#### Scenario: Reabrir con filtros aplicados
- **WHEN** hay aplicado el filtro "Egresos" y el usuario abre el panel
- **THEN** "Egresos" aparece seleccionado

### Requirement: Aplicar filtros con confirmación
Las selecciones hechas en el panel SHALL formar un borrador que no cambia la lista ni la tarjeta hasta que el usuario pulse "Aplicar filtros". Al pulsarlo, el panel SHALL cerrarse y los filtros SHALL aplicarse. Con varias etiquetas, un movimiento SHALL cumplir el filtro si tiene al menos una de ellas. Cerrar el panel sin aplicar (con el botón de cerrar, el fondo o el gesto de retroceso) SHALL descartar el borrador.

#### Scenario: Aplicar
- **WHEN** el usuario elige "Egresos" y pulsa "Aplicar filtros"
- **THEN** el panel se cierra
- **AND** la lista y la tarjeta solo consideran egresos
- **AND** el badge de "Filtros" muestra 1

#### Scenario: Seleccionar sin aplicar
- **WHEN** el usuario elige "Egresos" en el panel y aún no pulsa "Aplicar filtros"
- **THEN** la lista y la tarjeta del dashboard no cambian

#### Scenario: Cerrar sin aplicar
- **WHEN** el usuario elige "Egresos" y cierra el panel sin aplicar
- **THEN** los filtros aplicados no cambian
- **AND** al reabrir el panel se muestran los filtros que estaban aplicados, no la selección descartada

#### Scenario: Combinar tipo y lugar
- **WHEN** el usuario aplica "Ingresos" y la etiqueta "Casa"
- **THEN** la lista solo muestra ingresos con la etiqueta "Casa"

#### Scenario: Varias etiquetas coinciden en cualquiera
- **GIVEN** un movimiento con "Comida", otro con "Casa" y otro con "Familia"
- **WHEN** el usuario aplica las etiquetas "Comida" y "Casa"
- **THEN** la lista muestra los movimientos con "Comida" y con "Casa", y no el de "Familia"

### Requirement: Limpiar filtros
El panel SHALL ofrecer "Limpiar", que quita todos los filtros, los aplica al instante y cierra el panel. Mientras haya filtros aplicados, el encabezado de la lista SHALL ofrecer "Limpiar filtros" con el mismo efecto. Sin filtros aplicados, "Limpiar filtros" SHALL NOT mostrarse.

#### Scenario: Limpiar desde el panel
- **WHEN** hay filtros aplicados y el usuario pulsa "Limpiar" en el panel
- **THEN** el panel se cierra
- **AND** no hay filtros aplicados y el badge desaparece

#### Scenario: Limpiar desde la lista
- **WHEN** hay filtros aplicados y el usuario pulsa "Limpiar filtros" junto al título de la lista
- **THEN** no quedan filtros aplicados

#### Scenario: Sin filtros
- **WHEN** no hay filtros aplicados
- **THEN** el encabezado de la lista no muestra "Limpiar filtros"

### Requirement: Lista de movimientos del período
La lista SHALL mostrar todos los movimientos del período visible que cumplan los filtros aplicados, del más reciente al más antiguo, sin límite de cantidad. El encabezado SHALL mostrar el título "Movimientos" y un contador con la cantidad de movimientos mostrados. Cada fila SHALL conservar el formato actual (ícono, concepto, etiquetas, fecha, monto y detalle).

#### Scenario: Todos los movimientos del mes
- **WHEN** el período visible tiene 8 movimientos y no hay filtros
- **THEN** la lista muestra los 8 y el contador indica 8

#### Scenario: Orden
- **WHEN** el período visible tiene varios movimientos
- **THEN** aparecen del más reciente al más antiguo

#### Scenario: Contador con filtros
- **WHEN** el período tiene 8 movimientos, 3 de ellos ingresos, y el usuario aplica "Ingresos"
- **THEN** la lista muestra 3 movimientos y el contador indica 3

#### Scenario: Movimientos de otro mes
- **WHEN** el usuario cambia a un mes anterior
- **THEN** la lista muestra solo los movimientos de ese mes

#### Scenario: Movimiento sin etiquetas
- **WHEN** un movimiento no tiene etiquetas
- **THEN** su fila se muestra completa, sin etiquetas

### Requirement: Estado vacío
Cuando ningún movimiento del período cumple los filtros, la lista SHALL mostrar un mensaje de "Sin movimientos en este período" con una sugerencia de cambiar el mes o ajustar los filtros, y el contador SHALL indicar 0.

#### Scenario: Mes sin movimientos
- **WHEN** el período visible no tiene movimientos
- **THEN** se muestra el mensaje de estado vacío y el contador indica 0

#### Scenario: Filtros sin coincidencias
- **WHEN** el período tiene movimientos pero ninguno cumple los filtros aplicados
- **THEN** se muestra el mensaje de estado vacío
- **AND** "Limpiar filtros" sigue disponible

### Requirement: Barra de navegación sin cambios
El dashboard SHALL conservar la barra de navegación inferior con las mismas opciones que tenía, sin agregar ni quitar destinos.

#### Scenario: Destinos de la barra
- **WHEN** el usuario ve el dashboard
- **THEN** la barra inferior ofrece solo "Inicio" y "Ajustes"
