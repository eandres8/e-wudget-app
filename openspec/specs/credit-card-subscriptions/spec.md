# credit-card-subscriptions Specification

## Purpose

Define las suscripciones cobradas a una tarjeta de crédito: su frecuencia mensual o anual y su ciclo de vida, de modo que se puedan suspender o cancelar sin borrarlas.

## Requirements

### Requirement: Sección de suscripciones
El detalle SHALL mostrar una sección "Suscripciones" con la cantidad de suscripciones activas y el botón "Agregar". Cada suscripción SHALL mostrar su nombre, su estado, el día de cobro con la frecuencia y su valor. Las suscripciones SHALL listarse en el orden en que se registraron, con las suspendidas y canceladas incluidas y distinguidas de las activas por su texto y su color. Sin suscripciones, la sección SHALL mostrar un mensaje de que no hay suscripciones.

#### Scenario: Suscripción mensual
- **WHEN** hay una suscripción mensual "Netflix Plan Estándar" de $44.900 con cobro el día 10
- **THEN** su fila muestra "Netflix Plan Estándar", "Cobro día 10 · Mensual" y $44.900

#### Scenario: Suscripción anual
- **WHEN** hay una suscripción anual "iCloud+ 200GB" de $154.800 con cobro el 25 de marzo
- **THEN** su fila muestra "Cobro 25 Mar · Anual" y $154.800

#### Scenario: Contador de activas
- **WHEN** hay tres suscripciones, una de ellas suspendida
- **THEN** el contador de la sección muestra 2
- **AND** las tres aparecen en la lista

#### Scenario: Sin suscripciones
- **WHEN** la tarjeta no tiene suscripciones
- **THEN** la sección muestra el mensaje de que no hay suscripciones y el botón "Agregar"

#### Scenario: Lectura fallida
- **WHEN** las suscripciones no se pueden leer
- **THEN** la sección muestra un mensaje de error y el resto del detalle se conserva

### Requirement: Registro de una suscripción
El detalle SHALL ofrecer un panel inferior "Nueva Suscripción" desde el botón "Agregar" de la sección. El panel SHALL tener, en este orden: servicio, frecuencia (Mensual o Anual), valor, día de cobro y, solo si la frecuencia es Anual, mes de cobro. La frecuencia SHALL empezar en Mensual. Una suscripción nueva SHALL quedar activa.

#### Scenario: Guardar una mensual
- **WHEN** el usuario escribe "Spotify Duo", Mensual, $21.900 y día 18, y pulsa "Guardar Suscripción"
- **THEN** el panel se cierra
- **AND** la sección incluye la suscripción como activa con "Cobro día 18 · Mensual"

#### Scenario: Guardar una anual
- **WHEN** el usuario elige Anual, escribe día 25 y mes marzo con $154.800
- **THEN** la suscripción se guarda con "Cobro 25 Mar · Anual"

#### Scenario: Mes solo en anual
- **WHEN** el usuario cambia la frecuencia de Anual a Mensual
- **THEN** el panel deja de mostrar el campo del mes de cobro

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la sección no cambia

#### Scenario: Fallo al guardar
- **WHEN** la suscripción no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

### Requirement: Validación de la suscripción
El nombre SHALL tener al menos un carácter tras quitar espacios. El valor SHALL ser mayor que $0. El día de cobro SHALL ser un entero de 1 a 31 y, en una suscripción anual, el mes de cobro un entero de 1 a 12. Un dato faltante o inválido SHALL NOT sustituirse por un valor por defecto: el panel SHALL mostrar el error y seguir abierto con lo escrito.

#### Scenario: Campos vacíos
- **WHEN** el usuario guarda con el servicio, el valor o el día de cobro vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta y sigue abierto

#### Scenario: Día fuera de rango
- **WHEN** el usuario escribe 32 como día de cobro y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Anual sin mes
- **WHEN** el usuario elige Anual, deja el mes de cobro vacío y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

### Requirement: Detalle de la suscripción
Al pulsar una suscripción, el detalle SHALL abrir un panel inferior con su nombre, su estado, el valor recurrente, la frecuencia y la fecha de cobro, y las acciones que su estado permite.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa la suscripción "Netflix Plan Estándar"
- **THEN** se abre el panel con "Suscripción activa", $44.900, "Mensual" y "Día 10 de cada mes"

#### Scenario: Acciones según el estado
- **WHEN** el usuario abre una suscripción activa
- **THEN** el panel ofrece "Modificar", "Suspender" y "Cancelar"
- **AND** en una suspendida ofrece "Modificar", "Reanudar" y "Cancelar"
- **AND** en una cancelada ofrece "Modificar" y "Reactivar"

### Requirement: Ciclo de vida de la suscripción
Una suscripción SHALL estar activa, suspendida o cancelada. El usuario SHALL poder suspenderla, reanudarla, cancelarla y reactivarla. Cancelar SHALL pedir confirmación. Cambiar de estado SHALL NOT borrar la suscripción ni sus datos, y SHALL conservarse al cerrar y volver a abrir la app.

#### Scenario: Suspender
- **WHEN** el usuario suspende una suscripción activa
- **THEN** la fila pasa a mostrarse como suspendida
- **AND** el contador de activas baja en uno

#### Scenario: Reanudar
- **WHEN** el usuario reanuda una suscripción suspendida
- **THEN** la fila vuelve a mostrarse como activa y el contador sube en uno

#### Scenario: Cancelar con confirmación
- **WHEN** el usuario pulsa "Cancelar" y confirma
- **THEN** la suscripción se muestra como cancelada y sigue en la lista

#### Scenario: No cancelar
- **WHEN** el usuario rechaza la confirmación de cancelar
- **THEN** la suscripción conserva su estado

#### Scenario: Reactivar
- **WHEN** el usuario reactiva una suscripción cancelada
- **THEN** la suscripción vuelve a estar activa con los mismos datos

#### Scenario: Conservada entre sesiones
- **WHEN** el usuario suspende una suscripción, cierra la app y la abre de nuevo
- **THEN** la suscripción sigue en la lista y suspendida

#### Scenario: Fallo al cambiar de estado
- **WHEN** el cambio de estado no se puede guardar
- **THEN** el panel muestra un mensaje de error y la suscripción conserva su estado

### Requirement: Edición de una suscripción
El detalle SHALL ofrecer "Modificar" en el panel de la suscripción, que abre "Editar Suscripción" con sus datos ya llenos y las mismas validaciones del registro. Editar SHALL conservar su estado.

#### Scenario: Cambiar el valor
- **WHEN** el usuario modifica el valor de una suscripción suspendida a $49.900 y guarda
- **THEN** la suscripción muestra $49.900 y sigue suspendida

#### Scenario: Pasar de mensual a anual
- **WHEN** el usuario cambia la frecuencia a Anual y escribe el mes de cobro
- **THEN** la fila muestra el cobro con día y mes y "Anual"

### Requirement: Suscripciones ligadas a su tarjeta
Una suscripción SHALL pertenecer a una sola tarjeta y SHALL tener identidad propia: dos suscripciones con los mismos datos SHALL poder coexistir. Una suscripción SHALL borrarse de la base solo al eliminar su tarjeta.

#### Scenario: Eliminar la tarjeta
- **WHEN** el usuario elimina una tarjeta con suscripciones canceladas
- **THEN** esas suscripciones se eliminan junto con la tarjeta

#### Scenario: Suscripciones repetidas
- **WHEN** el usuario registra dos suscripciones con los mismos datos
- **THEN** la sección muestra dos filas
