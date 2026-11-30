# loan-detail Specification

## Purpose

Define la pantalla de detalle de un préstamo: cómo se abre, qué información y pagos muestra y los flujos de pagar la cuota pendiente, editar el préstamo y eliminarlo, sobre datos de demostración.

## Requirements

### Requirement: Apertura por navegación push
Al pulsar la tarjeta de un préstamo en la vista de préstamos, la app SHALL abrir el detalle de ese préstamo con una navegación push en la ruta `loan/:id`. El detalle SHALL ocultar el menú inferior y SHALL permitir volver a la lista.

#### Scenario: Abrir desde la lista
- **WHEN** el usuario pulsa la tarjeta del préstamo "Davivienda"
- **THEN** la app muestra el detalle de ese préstamo sobre la lista
- **AND** el menú inferior no se muestra

#### Scenario: Volver a la lista
- **WHEN** el usuario pulsa el botón de volver del encabezado
- **THEN** la app regresa a la vista de préstamos

### Requirement: Apertura por deeplink
La app SHALL abrir el detalle de un préstamo al recibir un enlace con el esquema de la app y la ruta `loan/:id`. Al volver desde ese detalle, la app SHALL mostrar la vista de préstamos.

#### Scenario: Enlace a un préstamo existente
- **WHEN** la app recibe el enlace `ewudgetapp://loan/bancolombia`
- **THEN** la app muestra el detalle del préstamo con id "bancolombia"

#### Scenario: Volver tras un deeplink
- **WHEN** el usuario abrió el detalle por un enlace y pulsa volver
- **THEN** la app muestra la vista de préstamos

### Requirement: Encabezado del detalle
La pantalla SHALL mostrar un encabezado con un botón de volver a la izquierda, el título "Detalle del Préstamo" al centro y un botón de editar a la derecha. El botón de editar SHALL abrir el mismo panel de edición que la acción "Editar" de la tarjeta.

#### Scenario: Elementos del encabezado
- **WHEN** el usuario abre el detalle de un préstamo
- **THEN** ve el botón de volver, el título "Detalle del Préstamo" y el botón de editar

### Requirement: Información del préstamo
La pantalla SHALL mostrar una tarjeta con el banco, el label si existe, la insignia de estado de pago, el valor pendiente y la cuota mensual, con el formato de pesos de la app. La tarjeta SHALL incluir las acciones "Editar" y "Eliminar".

#### Scenario: Préstamo con label
- **WHEN** el usuario abre un préstamo con banco "Bancolombia", label "Crédito de libre inversión", pendiente $14.200.000 y cuota $620.000
- **THEN** la tarjeta muestra esos cuatro datos y la insignia "Al día"
- **AND** muestra las acciones "Editar" y "Eliminar"

#### Scenario: Préstamo sin label
- **WHEN** el usuario abre un préstamo sin label
- **THEN** la tarjeta no muestra ningún texto de reemplazo bajo el banco

### Requirement: Cuota actual pendiente
Si el préstamo tiene una cuota pendiente, la pantalla SHALL mostrar la sección "Cuota actual pendiente" con el número de la cuota, su fecha de vencimiento, su valor y el botón "Pagar". Si no la tiene, la pantalla SHALL NOT mostrar la sección.

#### Scenario: Préstamo con cuota por pagar
- **WHEN** el usuario abre un préstamo cuya cuota pendiente es la #13 con vencimiento el 05 Dic 2026 y valor $620.000
- **THEN** la sección muestra "Cuota #13", "Vence: 05 Dic 2026", "$620.000" y el botón "Pagar"

#### Scenario: Préstamo sin cuota pendiente
- **WHEN** el usuario abre un préstamo que no tiene cuota pendiente
- **THEN** la pantalla no muestra la sección "Cuota actual pendiente"

### Requirement: Historial de pagos realizados
La pantalla SHALL mostrar la sección "Pagos de cuotas realizados" con un contador de cuotas y una fila por cada pago, del más reciente al más antiguo. Cada fila SHALL mostrar el número de cuota, la fecha de pago, el valor y la marca "Pagada".

#### Scenario: Lista de pagos
- **WHEN** el usuario abre un préstamo con las cuotas #12, #11, #10 y #9 pagadas
- **THEN** el contador indica "4 cuotas"
- **AND** las filas aparecen en el orden #12, #11, #10, #9

#### Scenario: Un solo pago
- **WHEN** el préstamo tiene una sola cuota pagada
- **THEN** el contador indica "1 cuota"

#### Scenario: Sin pagos
- **WHEN** el préstamo no tiene cuotas pagadas
- **THEN** la sección muestra un mensaje que indica que aún no hay pagos registrados

### Requirement: Flujo de pago de la cuota
Al pulsar "Pagar", la app SHALL abrir un panel inferior que muestre la cuota a pagar (número, vencimiento y valor) y las acciones "Confirmar pago" y "Cancelar". Confirmar, cancelar o pulsar fuera del panel SHALL cerrarlo. En esta etapa, ninguna de esas acciones SHALL modificar el saldo, la cuota pendiente ni el historial.

#### Scenario: Abrir el panel de pago
- **WHEN** el usuario pulsa "Pagar" en la cuota #13 de $620.000
- **THEN** se abre el panel con "Cuota #13", su vencimiento y "$620.000"

#### Scenario: Confirmar el pago
- **WHEN** el usuario pulsa "Confirmar pago"
- **THEN** el panel se cierra
- **AND** el valor pendiente, la cuota pendiente y el historial muestran los mismos datos que antes

#### Scenario: Cancelar el pago
- **WHEN** el usuario abre el panel de pago y pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la pantalla no cambia

### Requirement: Flujo de edición del préstamo
La acción "Editar", tanto en la tarjeta como en el encabezado, SHALL abrir un panel inferior con los campos banco, label, valor pendiente y cuota mensual precargados con los valores actuales. Los campos banco, valor pendiente y cuota SHALL ser obligatorios; el label SHALL ser opcional. Con los obligatorios completos, "Guardar Cambios" SHALL cerrar el panel; en esta etapa SHALL NOT modificar los datos mostrados.

#### Scenario: Abrir el panel con valores actuales
- **WHEN** el usuario pulsa "Editar" en el préstamo "Bancolombia"
- **THEN** el panel se abre con el banco "Bancolombia" y los valores actuales de label, pendiente y cuota

#### Scenario: Guardar con datos válidos
- **WHEN** el usuario cambia la cuota a $700.000 y pulsa "Guardar Cambios"
- **THEN** el panel se cierra
- **AND** la tarjeta sigue mostrando la cuota anterior

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario borra el banco y pulsa "Guardar Cambios"
- **THEN** el panel permanece abierto y muestra un mensaje de error indicando qué falta

#### Scenario: Cancelar la edición
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la pantalla no cambia

### Requirement: Flujo de eliminación del préstamo
La acción "Eliminar" SHALL abrir un diálogo de confirmación que nombre el banco del préstamo y ofrezca "Cancelar" y "Eliminar". Confirmar SHALL regresar a la vista de préstamos; en esta etapa SHALL NOT quitar el préstamo de la lista. Cancelar SHALL cerrar el diálogo sin cambios.

#### Scenario: Abrir el diálogo
- **WHEN** el usuario pulsa "Eliminar" en el préstamo "Davivienda"
- **THEN** el diálogo se abre y nombra a "Davivienda"

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar" en el diálogo
- **THEN** la app regresa a la vista de préstamos
- **AND** la lista sigue mostrando los mismos préstamos

#### Scenario: Cancelar la eliminación
- **WHEN** el usuario abre el diálogo y pulsa "Cancelar"
- **THEN** el diálogo se cierra
- **AND** el detalle sigue sin cambios

### Requirement: Préstamo inexistente
Si el `id` de la ruta no corresponde a ningún préstamo, la pantalla SHALL mostrar un estado vacío que indique que el préstamo no se encontró, con una acción para volver. La pantalla SHALL NOT mostrar acciones de editar, pagar ni eliminar.

#### Scenario: Id desconocido
- **WHEN** la app recibe el enlace `ewudgetapp://loan/no-existe`
- **THEN** la pantalla muestra "Préstamo no encontrado" y la acción para volver
- **AND** no muestra las acciones Editar, Pagar ni Eliminar

### Requirement: Datos de demostración en esta etapa
Mientras no exista la persistencia de préstamos, el detalle SHALL mostrar los datos fijos del préstamo correspondiente, los mismos de los que parte la lista, con al menos un préstamo con pagos y cuota pendiente. Los datos SHALL volver a ser los mismos al reabrir el detalle o reiniciar la app.

#### Scenario: Mismos datos en lista y detalle
- **WHEN** el usuario abre el detalle de "Bancolombia" desde la lista
- **THEN** el banco, el valor pendiente y la cuota coinciden con los de su tarjeta en la lista

#### Scenario: Reapertura
- **WHEN** el usuario confirma un pago, sale del detalle y lo vuelve a abrir
- **THEN** el detalle muestra los mismos datos de antes
