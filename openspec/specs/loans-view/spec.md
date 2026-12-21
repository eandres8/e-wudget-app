# loans-view Specification

## Purpose

Define la vista de préstamos a nombre del usuario: cómo se accede a ella, qué resumen y lista muestra, cómo indica el estado de pago de cada préstamo y qué campos tiene el formulario de nuevo préstamo.

## Requirements

### Requirement: Acceso desde el menú inferior
El menú inferior SHALL ofrecer una pestaña "Préstamos" con el ícono de banco, ubicada entre "Inicio" y "Tarjetas". Al pulsarla, la app SHALL mostrar la vista de préstamos y marcar esa pestaña como activa.

#### Scenario: Abrir la vista
- **WHEN** el usuario está en Inicio y pulsa la pestaña "Préstamos"
- **THEN** la app muestra la vista de préstamos
- **AND** la pestaña "Préstamos" aparece como activa y "Inicio" deja de estarlo

#### Scenario: Orden de las pestañas
- **WHEN** el usuario mira el menú inferior
- **THEN** las pestañas aparecen en el orden Inicio, Préstamos, Tarjetas, Ajustes

### Requirement: Encabezado de la vista
La vista SHALL mostrar un encabezado con el título "Mis Préstamos" al centro, el acceso al perfil a la izquierda y el acceso a las notificaciones a la derecha, con la misma apariencia que en el dashboard. El encabezado SHALL NOT incluir botón de volver ni botón para agregar préstamos.

#### Scenario: Elementos del encabezado
- **WHEN** el usuario abre la vista de préstamos
- **THEN** ve el ícono de perfil a la izquierda, el título "Mis Préstamos" al centro y el ícono de notificaciones a la derecha

#### Scenario: Notificaciones pendientes
- **WHEN** hay notificaciones sin leer
- **THEN** el ícono de notificaciones muestra el mismo indicador que en el dashboard

### Requirement: Resumen de préstamos
La vista SHALL mostrar una tarjeta de resumen con el saldo total pendiente, la cuota mensual total, la cantidad de préstamos activos y la de bancos. Solo SHALL contar los préstamos abiertos. La cuota total SHALL excluir los préstamos con saldo cero, y los bancos SHALL contarse sin repetir, sin distinguir mayúsculas. Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Totales de la lista
- **WHEN** la lista contiene préstamos de tres bancos con saldos de $14.200.000, $7.850.000 y $2.600.000 y cuotas de $620.000, $340.000 y $160.000
- **THEN** la tarjeta muestra un saldo total pendiente de $24.650.000
- **AND** muestra una cuota mensual total de $1.120.000
- **AND** muestra "3 activos" y "3 bancos"

#### Scenario: Singular
- **WHEN** la lista contiene un solo préstamo
- **THEN** la tarjeta indica "1 activo" y "1 banco"

#### Scenario: Dos préstamos del mismo banco
- **WHEN** hay dos préstamos abiertos de "Davivienda"
- **THEN** la tarjeta indica "2 activos" y "1 banco"

#### Scenario: Cerrados y saldados
- **WHEN** hay un préstamo cerrado y otro abierto con saldo $0
- **THEN** el cerrado no cuenta en ninguna cifra
- **AND** el saldado cuenta como activo pero no suma a la cuota mensual total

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
La vista SHALL ofrecer abrir un panel inferior "Nuevo Préstamo" desde el botón de agregar de la lista y desde el acceso rápido al final de ella. El panel SHALL tener, en este orden: banco o entidad, label, valor desembolsado inicial, plazo total en cuotas, valor pendiente, valor de la cuota mensual, día de pago y próxima cuota número. Label y próxima cuota SHALL ser opcionales; los demás, obligatorios. Guardar SHALL agregar el préstamo a la lista.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Nuevo" en la cabecera de la lista
- **THEN** se abre el panel "Nuevo Préstamo" con los campos vacíos
- **AND** el campo label aparece debajo del de banco

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra
- **AND** la lista y los totales no cambian

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario pulsa "Guardar Préstamo" con el banco, el valor desembolsado, el plazo, el valor pendiente, la cuota o el día de pago vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta
- **AND** el panel sigue abierto

#### Scenario: Label vacío
- **WHEN** el usuario llena los campos obligatorios, deja el label vacío y pulsa "Guardar Préstamo"
- **THEN** no aparece error por el label
- **AND** el panel se cierra y la lista incluye el préstamo

#### Scenario: Fallo al guardar
- **WHEN** el préstamo no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

### Requirement: Sección de préstamos cerrados
Cuando existan préstamos cerrados, la vista SHALL mostrarlos en una sección "Cerrados" al final de la lista, del cierre más reciente al más antiguo, con la insignia "Cerrado". Cada tarjeta SHALL abrir su detalle. Sin préstamos cerrados, la sección SHALL NOT mostrarse.

#### Scenario: Préstamo cerrado
- **WHEN** el usuario cierra un préstamo
- **THEN** deja la lista de abiertos y aparece en "Cerrados" con la insignia "Cerrado"

#### Scenario: Sin cerrados
- **WHEN** no hay préstamos cerrados
- **THEN** la vista no muestra la sección "Cerrados"

### Requirement: Lista vacía y errores de lectura
Sin préstamos abiertos, la vista SHALL mostrar un mensaje de que no hay préstamos activos junto a los accesos para agregar uno. Si los préstamos no se pueden leer, SHALL mostrar un mensaje de error en lugar de la lista.

#### Scenario: Primera vez
- **WHEN** el usuario abre la vista sin haber creado préstamos
- **THEN** ve el mensaje de lista vacía y el acceso para agregar
- **AND** el resumen muestra $0, "0 activos" y "0 bancos"

#### Scenario: Lectura fallida
- **WHEN** los préstamos no se pueden leer
- **THEN** la vista muestra un mensaje de error

### Requirement: Día de pago y número de cuota
El día de pago SHALL ser un entero de 1 a 31. La próxima cuota SHALL ser un entero desde 1, y SHALL valer 1 si se deja vacía.

#### Scenario: Valores fuera de rango
- **WHEN** el usuario escribe 32 como día de pago o 0 como próxima cuota y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Próxima cuota vacía
- **WHEN** el usuario guarda un préstamo sin indicar la próxima cuota
- **THEN** la próxima cuota del préstamo es la #1
