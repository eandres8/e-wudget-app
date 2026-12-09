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
La app SHALL abrir el detalle de un préstamo al recibir un enlace con el esquema de la app y la ruta `loan/:id`. Al volver desde ese detalle, la app SHALL mostrar la vista de préstamos. Mientras el préstamo se está leyendo, la pantalla SHALL NOT indicar que no existe.

#### Scenario: Enlace a un préstamo existente
- **WHEN** la app recibe el enlace `ewudgetapp://loan/<id>` de un préstamo guardado
- **THEN** la app muestra el detalle de ese préstamo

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
Si el préstamo está abierto y su saldo es mayor que cero, la pantalla SHALL mostrar la sección "Cuota actual pendiente" con el número de la cuota, su fecha de vencimiento, el valor de la cuota mensual y el botón "Pagar". En otro caso SHALL NOT mostrar la sección.

#### Scenario: Préstamo con cuota por pagar
- **WHEN** el usuario abre un préstamo cuya cuota pendiente es la #13 con vencimiento el 05 Dic 2026 y valor $620.000
- **THEN** la sección muestra "Cuota #13", "Vence: 05 Dic 2026", "$620.000" y el botón "Pagar"

#### Scenario: Préstamo sin cuota pendiente
- **WHEN** el usuario abre un préstamo con saldo $0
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
Al pulsar "Pagar", la app SHALL abrir un panel inferior con la cuota a pagar (número, vencimiento y valor), el campo "Saldo después del pago" y las acciones "Confirmar pago" y "Cancelar". El campo SHALL venir con el saldo menos la cuota, nunca bajo cero, y ser editable. Confirmar SHALL registrar el pago y actualizar la pantalla; cancelar o pulsar fuera SHALL NOT cambiar nada.

#### Scenario: Abrir el panel de pago
- **WHEN** el usuario pulsa "Pagar" en la cuota #13 de $620.000 de un préstamo con saldo $14.200.000
- **THEN** se abre el panel con "Cuota #13", su vencimiento, "$620.000" y saldo después del pago 13.580.000

#### Scenario: Confirmar el pago
- **WHEN** el usuario cambia el saldo a 13.700.000 y pulsa "Confirmar pago"
- **THEN** el panel se cierra
- **AND** el saldo es $13.700.000, la cuota pendiente es la #14 y el historial empieza por la #13

#### Scenario: Saldo vacío
- **WHEN** el usuario borra el saldo y pulsa "Confirmar pago"
- **THEN** el panel muestra un mensaje de error y no registra nada

#### Scenario: Fallo al pagar
- **WHEN** el pago no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error

#### Scenario: Cancelar el pago
- **WHEN** el usuario abre el panel de pago y pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la pantalla no cambia

### Requirement: Flujo de edición del préstamo
La acción "Editar", en la tarjeta o en el encabezado, SHALL abrir un panel con los campos del alta precargados. Aplican las reglas del formulario de alta, salvo que el pendiente admite cero y un préstamo sin desembolso ni plazo puede seguir así. La próxima cuota SHALL ser mayor que la última pagada. Cambiar el día SHALL mover el vencimiento a ese día, en el mismo mes. "Guardar Cambios" SHALL guardar y reflejarse en el detalle y la lista.

#### Scenario: Abrir el panel con valores actuales
- **WHEN** el usuario pulsa "Editar" en el préstamo "Bancolombia"
- **THEN** el panel se abre con el banco "Bancolombia" y los valores actuales de los demás campos

#### Scenario: Guardar con datos válidos
- **WHEN** el usuario cambia la cuota a $700.000 y pulsa "Guardar Cambios"
- **THEN** el panel se cierra
- **AND** el detalle y la lista muestran la cuota de $700.000
- **AND** los pagos ya registrados conservan su valor

#### Scenario: Cambiar el día de pago
- **GIVEN** una cuota que vence el 05 Dic 2026
- **WHEN** el usuario cambia el día de pago a 20
- **THEN** la cuota vence el 20 Dic 2026

#### Scenario: Número de cuota ya pagado
- **GIVEN** un préstamo con la cuota #12 como última pagada
- **WHEN** el usuario pone 12 como próxima cuota y guarda
- **THEN** el panel sigue abierto con un mensaje de error

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario borra el banco y pulsa "Guardar Cambios"
- **THEN** el panel permanece abierto y muestra un mensaje de error indicando qué falta

#### Scenario: Cancelar la edición
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la pantalla no cambia

#### Scenario: Completar un préstamo anterior
- **GIVEN** un préstamo sin desembolso ni plazo
- **WHEN** el usuario escribe ambos y pulsa "Guardar Cambios"
- **THEN** el detalle muestra la proyección del crédito

#### Scenario: Editar un préstamo anterior sin completarlo
- **GIVEN** un préstamo sin desembolso ni plazo
- **WHEN** el usuario cambia la cuota y deja ambos vacíos
- **THEN** el cambio se guarda

#### Scenario: Datos a medias
- **WHEN** el usuario escribe solo uno de los dos, o borra uno que el préstamo ya tenía, y guarda
- **THEN** el panel sigue abierto con un mensaje de qué falta

### Requirement: Flujo de eliminación del préstamo
La acción "Eliminar" SHALL abrir un diálogo que muestre el banco, el label si existe, el saldo pendiente, la cantidad de pagos que se borrarán y su total, avise que no se puede deshacer y ofrezca "Cancelar" y "Eliminar". Con pagos, SHALL avisar además que cambiarán los saldos de esos meses. Confirmar SHALL borrar y volver a la lista; cancelar SHALL NOT cambiar nada.

#### Scenario: Abrir el diálogo
- **WHEN** el usuario pulsa "Eliminar" en un préstamo de "Bancolombia" con saldo $14.200.000 y 4 pagos de $620.000
- **THEN** el diálogo muestra "Bancolombia", $14.200.000, 4 pagos y un total de $2.480.000
- **AND** avisa que los saldos de esos meses van a cambiar

#### Scenario: Sin pagos
- **WHEN** el préstamo no tiene pagos
- **THEN** el diálogo indica 0 pagos y no menciona los saldos de otros meses

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar" en el diálogo
- **THEN** la app regresa a la vista de préstamos
- **AND** la lista ya no incluye el préstamo

#### Scenario: Fallo al eliminar
- **WHEN** el borrado falla
- **THEN** el diálogo sigue abierto con un mensaje de error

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

### Requirement: Flujo de cierre del préstamo
El detalle de un préstamo abierto SHALL ofrecer "Cerrar préstamo". La acción SHALL abrir un diálogo que nombre el banco, muestre el saldo pendiente y la cantidad de pagos que se conservan, y ofrezca "Cancelar" y "Cerrar préstamo". Confirmar SHALL cerrar el préstamo y volver a la lista.

#### Scenario: Confirmar el cierre
- **WHEN** el usuario confirma el cierre
- **THEN** la app vuelve a la vista de préstamos y el préstamo está en "Cerrados"

#### Scenario: Cancelar el cierre
- **WHEN** el usuario pulsa "Cancelar" en el diálogo
- **THEN** el diálogo se cierra y el préstamo sigue abierto

### Requirement: Detalle de un préstamo cerrado
El detalle de un préstamo cerrado SHALL ser de solo lectura: muestra la insignia "Cerrado", sus datos, su historial de pagos y la acción "Eliminar". SHALL NOT ofrecer editar, pagar ni cerrar, ni mostrar la cuota pendiente.

#### Scenario: Abrir un cerrado
- **WHEN** el usuario abre un préstamo desde la sección "Cerrados"
- **THEN** ve la insignia "Cerrado", el historial y "Eliminar"
- **AND** no ve "Editar", "Pagar" ni "Cerrar préstamo"

### Requirement: Proyección del crédito
El detalle de un préstamo abierto con desembolso y plazo SHALL mostrar la sección "Proyección del crédito" con las cuotas pendientes, la tasa mensual, la efectiva anual, el interés por pagar y el reparto de la próxima cuota, y SHALL avisar que son estimados con cuota fija, sin seguros ni otros cargos. SHALL actualizarse al pagar o editar.

#### Scenario: Préstamo con datos del crédito
- **WHEN** el usuario abre el préstamo de ejemplo con deuda $14.200.000
- **THEN** la sección muestra 27 cuotas, 1,09 %, 13,94 %, $2.234.557, $155.299 de interés y $464.701 de abono
- **AND** muestra el aviso de que son valores estimados

#### Scenario: Después de pagar
- **WHEN** el usuario confirma un pago con un saldo menor
- **THEN** la sección se recalcula con el nuevo saldo

#### Scenario: Saldo en cero
- **WHEN** la deuda es $0
- **THEN** la sección muestra las tasas, 0 cuotas y $0 de interés, sin reparto

### Requirement: Préstamo sin proyección
Un préstamo abierto sin desembolso o plazo SHALL mostrar en el lugar de la proyección una invitación a completarlos editando el préstamo. Un préstamo cerrado SHALL NOT mostrar ni la sección ni la invitación.

#### Scenario: Faltan datos
- **WHEN** el usuario abre un préstamo guardado sin desembolso ni plazo
- **THEN** ve la invitación a completarlos y ninguna cifra estimada

#### Scenario: Préstamo cerrado
- **WHEN** el usuario abre un préstamo cerrado
- **THEN** no ve la proyección del crédito
