# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
