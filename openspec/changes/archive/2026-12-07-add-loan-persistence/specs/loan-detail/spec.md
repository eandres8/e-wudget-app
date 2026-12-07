# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Apertura por deeplink
La app SHALL abrir el detalle de un préstamo al recibir un enlace con el esquema de la app y la ruta `loan/:id`. Al volver desde ese detalle, la app SHALL mostrar la vista de préstamos. Mientras el préstamo se está leyendo, la pantalla SHALL NOT indicar que no existe.

#### Scenario: Enlace a un préstamo existente
- **WHEN** la app recibe el enlace `ewudgetapp://loan/<id>` de un préstamo guardado
- **THEN** la app muestra el detalle de ese préstamo

#### Scenario: Volver tras un deeplink
- **WHEN** el usuario abrió el detalle por un enlace y pulsa volver
- **THEN** la app muestra la vista de préstamos

### Requirement: Cuota actual pendiente
Si el préstamo está abierto y su saldo es mayor que cero, la pantalla SHALL mostrar la sección "Cuota actual pendiente" con el número de la cuota, su fecha de vencimiento, el valor de la cuota mensual y el botón "Pagar". En otro caso SHALL NOT mostrar la sección.

#### Scenario: Préstamo con cuota por pagar
- **WHEN** el usuario abre un préstamo cuya cuota pendiente es la #13 con vencimiento el 05 Dic 2026 y valor $620.000
- **THEN** la sección muestra "Cuota #13", "Vence: 05 Dic 2026", "$620.000" y el botón "Pagar"

#### Scenario: Préstamo sin cuota pendiente
- **WHEN** el usuario abre un préstamo con saldo $0
- **THEN** la pantalla no muestra la sección "Cuota actual pendiente"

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
La acción "Editar", en la tarjeta o en el encabezado, SHALL abrir un panel con banco, label, valor pendiente, cuota, día de pago y próxima cuota precargados. Aplican las reglas del formulario de alta, salvo que el pendiente admite cero. La próxima cuota SHALL ser mayor que la última pagada. Cambiar el día SHALL mover el vencimiento a ese día, en el mismo mes. "Guardar Cambios" SHALL guardar y reflejarse en el detalle y la lista.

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

## REMOVED Requirements

### Requirement: Datos de demostración en esta etapa
**Reason**: El detalle lee préstamos y pagos de la base de datos.
**Migration**: Ninguna. Los datos de demostración nunca se guardaron; ver `loan-lifecycle`.
