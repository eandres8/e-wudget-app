## Purpose

Define qué período muestra el dashboard, cómo el usuario navega entre meses y años dentro de límites, cómo se conserva esa elección durante la sesión y cómo la tarjeta de resumen refleja el período y los filtros vigentes.

## ADDED Requirements

### Requirement: Período inicial
El dashboard SHALL mostrar el mes actual y ningún filtro cuando la app se abre sin que el usuario haya elegido nada en la sesión. El período y los filtros SHALL NOT guardarse en disco, de modo que cada apertura en frío empiece en el mes actual.

#### Scenario: Primera apertura de la sesión
- **WHEN** el usuario abre la app y entra al dashboard por primera vez en la sesión
- **THEN** el selector muestra el mes y año actuales
- **AND** no hay filtros activos
- **AND** la lista y la tarjeta corresponden al mes actual

#### Scenario: Reinicio de la app
- **WHEN** el usuario eligió un mes anterior, cierra la app por completo y la vuelve a abrir
- **THEN** el dashboard muestra el mes actual sin filtros

### Requirement: Conservar el período durante la sesión
El período elegido y los filtros aplicados SHALL conservarse mientras la app siga abierta, incluso si el usuario navega a otra pestaña y vuelve al dashboard.

#### Scenario: Ir a Ajustes y volver
- **WHEN** el usuario elige septiembre, aplica el filtro "Egresos", abre Ajustes y regresa a Inicio
- **THEN** el dashboard sigue mostrando septiembre con el filtro "Egresos" aplicado

### Requirement: Navegación por mes
El selector SHALL mostrar el período visible como "Mes Año" y ofrecer flechas para ir al mes anterior y al siguiente. Cambiar de mes SHALL actualizar la lista y la tarjeta, y SHALL conservar los filtros aplicados.

#### Scenario: Mes anterior
- **WHEN** el período visible es noviembre de 2026 y el usuario pulsa la flecha de mes anterior
- **THEN** el selector muestra octubre de 2026
- **AND** la lista y la tarjeta corresponden a octubre

#### Scenario: Cambio de año
- **WHEN** el período visible es enero de 2026 y el usuario pulsa la flecha de mes anterior
- **THEN** el selector muestra diciembre de 2025

#### Scenario: Filtros al cambiar de mes
- **WHEN** hay un filtro aplicado y el usuario cambia de mes
- **THEN** el filtro sigue aplicado en el nuevo mes

### Requirement: Tope superior en el mes actual
El usuario SHALL NOT poder navegar a un período posterior al mes actual. La flecha de mes siguiente SHALL estar deshabilitada cuando el período visible es el mes actual.

#### Scenario: Flecha siguiente en el mes actual
- **WHEN** el período visible es el mes actual
- **THEN** la flecha de mes siguiente está deshabilitada y no cambia el período al pulsarla

#### Scenario: Meses futuros en el panel
- **WHEN** el panel de mes y año muestra el año actual
- **THEN** los meses posteriores al actual están deshabilitados y no se pueden elegir
- **AND** la flecha de año siguiente está deshabilitada

### Requirement: Tope inferior en el primer movimiento
El usuario SHALL NOT poder navegar a un período anterior al mes del primer movimiento registrado. Cuando no hay movimientos, el tope inferior SHALL ser el mes actual.

#### Scenario: Flecha anterior en el primer mes con datos
- **WHEN** el primer movimiento es de agosto de 2026 y el período visible es agosto de 2026
- **THEN** la flecha de mes anterior está deshabilitada

#### Scenario: Meses anteriores en el panel
- **WHEN** el primer movimiento es de agosto de 2026 y el panel muestra 2026
- **THEN** los meses de enero a julio están deshabilitados

#### Scenario: Sin movimientos
- **WHEN** no hay ningún movimiento registrado
- **THEN** las flechas de mes anterior y siguiente están deshabilitadas en el mes actual

### Requirement: Panel de mes y año
Al pulsar la etiqueta del período, el selector SHALL abrir un panel con el año visible, flechas de año anterior y siguiente, y una cuadrícula con los 12 meses. El panel SHALL abrirse empujando hacia abajo el contenido que tiene debajo, con una animación, y no superponerse a él. El panel SHALL ofrecer "Ir al mes actual" y "Cerrar". Elegir un mes SHALL aplicarse al instante y cerrar el panel.

#### Scenario: Elegir un mes
- **WHEN** el usuario abre el panel, cambia al año anterior y pulsa "Mar"
- **THEN** el período visible pasa a marzo de ese año
- **AND** el panel se cierra

#### Scenario: Ir al mes actual
- **WHEN** el usuario está en un mes anterior, abre el panel y pulsa "Ir al mes actual"
- **THEN** el período visible pasa al mes actual
- **AND** el panel se cierra

#### Scenario: Cerrar sin cambios
- **WHEN** el usuario abre el panel y pulsa "Cerrar"
- **THEN** el panel se cierra y el período visible no cambia

#### Scenario: El panel empuja la lista
- **WHEN** el usuario abre el panel
- **THEN** la lista de movimientos se desplaza hacia abajo y queda completa debajo del panel

### Requirement: Tarjeta de resumen del período
La tarjeta SHALL mostrar como valor principal el neto del período visible (ingresos menos egresos) con el rótulo "Balance de {mes}", e indicar debajo los ingresos y los egresos de ese período. Los tres valores SHALL respetar los filtros aplicados. La tarjeta SHALL conservar la opción de ocultar y mostrar los valores. El saldo total acumulado SHALL NOT mostrarse.

#### Scenario: Neto del mes
- **WHEN** el período visible es noviembre y sus movimientos suman ingresos de $4.550.000 y egresos de $1.082.400
- **THEN** la tarjeta muestra "Balance de Noviembre" con $3.467.600
- **AND** muestra ingresos de $4.550.000 y egresos de $1.082.400

#### Scenario: Neto negativo
- **WHEN** los egresos del período superan a los ingresos
- **THEN** el valor principal se muestra con signo negativo

#### Scenario: Cambio de período
- **WHEN** el usuario cambia a otro mes
- **THEN** el rótulo y los tres valores de la tarjeta corresponden al nuevo mes

#### Scenario: Filtro de tipo
- **WHEN** el usuario aplica el filtro "Ingresos"
- **THEN** los egresos de la tarjeta son $0
- **AND** el valor principal es igual a los ingresos del período

#### Scenario: Filtro de lugar
- **WHEN** el usuario aplica el filtro de un lugar
- **THEN** los tres valores de la tarjeta solo cuentan movimientos de ese lugar

#### Scenario: Ocultar valores
- **WHEN** el usuario pulsa el botón de ocultar la tarjeta
- **THEN** los tres valores se reemplazan por una máscara hasta que los vuelva a mostrar

### Requirement: Volver al mes actual al registrar
Después de registrar un movimiento, el dashboard SHALL pasar al mes actual conservando los filtros aplicados y SHALL refrescar la lista y la tarjeta.

#### Scenario: Registrar estando en un mes anterior
- **WHEN** el usuario está en septiembre y registra un movimiento nuevo
- **THEN** el período visible pasa al mes actual
- **AND** los filtros aplicados se conservan
- **AND** la tarjeta incluye el movimiento nuevo salvo que un filtro lo excluya
