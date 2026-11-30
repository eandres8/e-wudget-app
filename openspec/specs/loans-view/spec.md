# loans-view Specification

## Purpose

Define la vista de préstamos a nombre del usuario: cómo se accede a ella, qué resumen y lista muestra, cómo indica el estado de pago de cada préstamo y qué campos tiene el formulario de nuevo préstamo.

## Requirements

### Requirement: Acceso desde el menú inferior
El menú inferior SHALL ofrecer una pestaña "Préstamos" con el ícono de banco, ubicada entre "Inicio" y "Ajustes". Al pulsarla, la app SHALL mostrar la vista de préstamos y marcar esa pestaña como activa.

#### Scenario: Abrir la vista
- **WHEN** el usuario está en Inicio y pulsa la pestaña "Préstamos"
- **THEN** la app muestra la vista de préstamos
- **AND** la pestaña "Préstamos" aparece como activa y "Inicio" deja de estarlo

#### Scenario: Orden de las pestañas
- **WHEN** el usuario mira el menú inferior
- **THEN** las pestañas aparecen en el orden Inicio, Préstamos, Ajustes

### Requirement: Encabezado de la vista
La vista SHALL mostrar un encabezado con el título "Mis Préstamos" al centro, el acceso al perfil a la izquierda y el acceso a las notificaciones a la derecha, con la misma apariencia que en el dashboard. El encabezado SHALL NOT incluir botón de volver ni botón para agregar préstamos.

#### Scenario: Elementos del encabezado
- **WHEN** el usuario abre la vista de préstamos
- **THEN** ve el ícono de perfil a la izquierda, el título "Mis Préstamos" al centro y el ícono de notificaciones a la derecha

#### Scenario: Notificaciones pendientes
- **WHEN** hay notificaciones sin leer
- **THEN** el ícono de notificaciones muestra el mismo indicador que en el dashboard

### Requirement: Resumen de préstamos
La vista SHALL mostrar una tarjeta de resumen con el saldo total pendiente, la cuota mensual total y la cantidad de entidades. El saldo y la cuota SHALL ser la suma de los préstamos listados, y la cantidad SHALL ser el número de préstamos. Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Totales de la lista
- **WHEN** la lista contiene préstamos con saldos de $14.200.000, $7.850.000 y $2.600.000 y cuotas de $620.000, $340.000 y $160.000
- **THEN** la tarjeta muestra un saldo total pendiente de $24.650.000
- **AND** muestra una cuota mensual total de $1.120.000
- **AND** muestra 3 entidades

#### Scenario: Singular
- **WHEN** la lista contiene un solo préstamo
- **THEN** la tarjeta indica "1 activo" y "1 banco"

### Requirement: Lista de préstamos
La vista SHALL listar un préstamo por tarjeta. Cada tarjeta SHALL mostrar el banco, el valor pendiente, la cuota mensual y el estado de pago. Si el préstamo tiene label, la tarjeta SHALL mostrarlo bajo el nombre del banco; si no lo tiene, SHALL NOT mostrar texto en ese lugar. Cada tarjeta SHALL ser pulsable y abrir el detalle de su préstamo.

#### Scenario: Préstamo con label
- **WHEN** un préstamo tiene banco "Davivienda" y label "Crédito vehículo"
- **THEN** su tarjeta muestra "Davivienda" con "Crédito vehículo" debajo

#### Scenario: Préstamo sin label
- **WHEN** un préstamo no tiene label
- **THEN** su tarjeta muestra el banco, el valor pendiente, la cuota y el estado
- **AND** no muestra ningún texto de reemplazo bajo el banco

#### Scenario: Abrir el detalle desde la tarjeta
- **WHEN** el usuario pulsa la tarjeta de un préstamo
- **THEN** la app abre el detalle de ese préstamo

#### Scenario: Tarjeta accesible
- **WHEN** un lector de pantalla recorre la lista
- **THEN** cada tarjeta se anuncia como un botón con el nombre del banco

### Requirement: Estado de pago visible
Cada tarjeta SHALL mostrar una insignia con uno de tres estados: "Al día", "Pendiente" o "En mora". Cada estado SHALL distinguirse de los otros por su texto y por su color.

#### Scenario: Los tres estados
- **WHEN** la lista contiene un préstamo en cada estado
- **THEN** cada tarjeta muestra la insignia que corresponde a su estado
- **AND** las tres insignias se distinguen entre sí por texto y color

### Requirement: Formulario de nuevo préstamo
La vista SHALL ofrecer abrir un panel inferior "Nuevo Préstamo" desde el botón de agregar de la lista y desde el acceso rápido al final de ella. El panel SHALL tener, en este orden, los campos: banco o entidad, label, valor pendiente y valor de la cuota mensual. El label SHALL ser opcional; los otros tres SHALL ser obligatorios.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Nuevo" en la cabecera de la lista
- **THEN** se abre el panel "Nuevo Préstamo" con los campos vacíos
- **AND** el campo label aparece debajo del de banco

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra
- **AND** la lista y los totales no cambian

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario pulsa "Guardar Préstamo" con el banco, el valor pendiente o la cuota vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta
- **AND** el panel sigue abierto

#### Scenario: Label vacío
- **WHEN** el usuario llena banco, valor pendiente y cuota, deja el label vacío y pulsa "Guardar Préstamo"
- **THEN** no aparece error por el label

### Requirement: Datos de demostración en esta etapa
Mientras no exista la persistencia de préstamos, la vista SHALL mostrar una lista fija que incluya al menos un préstamo en cada estado de pago. Guardar el formulario SHALL NOT agregar préstamos a la lista ni conservar datos al reabrir la app.

#### Scenario: Guardar con datos válidos
- **WHEN** el usuario llena los campos obligatorios y pulsa "Guardar Préstamo"
- **THEN** el panel se cierra
- **AND** la lista y los totales siguen mostrando solo los datos fijos

#### Scenario: Reinicio de la app
- **WHEN** el usuario cierra la app por completo y la vuelve a abrir
- **THEN** la vista muestra los mismos datos fijos
