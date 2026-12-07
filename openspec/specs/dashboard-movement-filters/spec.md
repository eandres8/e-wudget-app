## Purpose

Define las acciones rápidas del dashboard, el panel de filtros por tipo y lugar con confirmación explícita, y la lista de movimientos del período con su contador, limpieza de filtros y estado vacío.

## Requirements

### Requirement: Acciones rápidas
Bajo la tarjeta de resumen, el dashboard SHALL ofrecer exactamente dos acciones: "Registrar" y "Filtros". "Registrar" SHALL abrir el formulario de nuevo movimiento. "Filtros" SHALL abrir el panel de filtros y mostrar un badge con la cantidad de filtros activos cuando esa cantidad sea mayor que cero.

#### Scenario: Acciones disponibles
- **WHEN** el usuario ve el dashboard
- **THEN** ve las acciones "Registrar" y "Filtros"
- **AND** no ve "Servicios", "Factura" ni "Análisis"

#### Scenario: Badge sin filtros
- **WHEN** no hay filtros aplicados
- **THEN** el botón "Filtros" no muestra badge

#### Scenario: Badge con filtros
- **WHEN** hay aplicados un tipo y un lugar
- **THEN** el botón "Filtros" muestra un badge con el número 2

### Requirement: Panel de filtros
El botón "Filtros" SHALL abrir un bottom sheet modal con dos grupos de opciones excluyentes: tipo de movimiento ("Todos", "Ingresos", "Egresos") y lugar ("Todos los lugares", un botón por cada grupo registrado en la app y el grupo reservado "Préstamo", sin repetirlo). Al abrirse, SHALL mostrar los filtros aplicados en ese momento.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Filtros"
- **THEN** se abre el panel con "Todos" y "Todos los lugares" seleccionados si no hay filtros aplicados

#### Scenario: Lugares reales
- **WHEN** el usuario tiene registrados los grupos "Mi Casa" y "Apto 302" y abre el panel
- **THEN** los lugares ofrecidos son "Todos los lugares", "Mi Casa", "Apto 302" y "Préstamo"

#### Scenario: Filtrar los pagos de préstamos
- **WHEN** el usuario aplica el lugar "Préstamo"
- **THEN** la lista y la tarjeta solo consideran los pagos de préstamos del período

#### Scenario: Reabrir con filtros aplicados
- **WHEN** hay aplicado el filtro "Egresos" y el usuario abre el panel
- **THEN** "Egresos" aparece seleccionado

### Requirement: Aplicar filtros con confirmación
Las selecciones hechas en el panel SHALL formar un borrador que no cambia la lista ni la tarjeta hasta que el usuario pulse "Aplicar filtros". Al pulsarlo, el panel SHALL cerrarse y los filtros SHALL aplicarse. Cerrar el panel sin aplicar (con el botón de cerrar, el fondo o el gesto de retroceso) SHALL descartar el borrador.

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
- **WHEN** el usuario aplica "Ingresos" y el lugar "Apto Arrendado"
- **THEN** la lista solo muestra ingresos de "Apto Arrendado"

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
La lista SHALL mostrar todos los movimientos del período visible que cumplan los filtros aplicados, del más reciente al más antiguo, sin límite de cantidad. El encabezado SHALL mostrar el título "Movimientos" y un contador con la cantidad de movimientos mostrados. Cada fila SHALL conservar el formato actual (ícono, concepto, lugar, fecha, monto y detalle).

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
