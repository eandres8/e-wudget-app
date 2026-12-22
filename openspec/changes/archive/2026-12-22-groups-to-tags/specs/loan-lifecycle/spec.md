# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Grupo reservado para préstamos`
- TO: `### Requirement: Etiquetas reservadas para préstamos`

## MODIFIED Requirements

### Requirement: Persistencia de préstamos
La app SHALL guardar cada préstamo en la base de datos local con banco, label, valor pendiente, cuota mensual, día de pago, número de la próxima cuota y su vencimiento, y con el valor desembolsado y el plazo total cuando se conocen. Los préstamos SHALL seguir disponibles al reabrir la app.

#### Scenario: Reinicio de la app
- **WHEN** el usuario crea un préstamo, cierra la app por completo y la vuelve a abrir
- **THEN** el préstamo aparece con los mismos datos

#### Scenario: Instalación existente
- **GIVEN** una instalación anterior con movimientos y etiquetas
- **WHEN** se actualiza la app
- **THEN** los movimientos y etiquetas se conservan sin cambios
- **AND** no hay ningún préstamo registrado

#### Scenario: Préstamo anterior sin datos del crédito
- **GIVEN** un préstamo guardado antes de que existieran el desembolso y el plazo
- **WHEN** se actualiza la app
- **THEN** el préstamo conserva sus datos y pagos, sin desembolso ni plazo

### Requirement: Pago de una cuota
Confirmar un pago SHALL registrar un gasto con fecha actual por el valor de la cuota mensual, dejar el préstamo con el saldo indicado por el usuario y avanzar a la siguiente cuota. Ambos cambios SHALL guardarse juntos o ninguno. Una misma cuota SHALL NOT registrarse dos veces.

#### Scenario: Pago registrado
- **WHEN** el usuario paga la cuota #13 de $620.000 de "Bancolombia" con saldo posterior $13.700.000
- **THEN** los movimientos incluyen un gasto "Cuota #13" de $620.000, con las etiquetas "Préstamos" y "Cuota" y detalle "Bancolombia"
- **AND** el préstamo queda con saldo $13.700.000 y próxima cuota #14

#### Scenario: Fallo al guardar
- **WHEN** el pago no se puede guardar
- **THEN** no se registra ningún movimiento y el préstamo no cambia

#### Scenario: Doble confirmación
- **WHEN** el usuario pulsa dos veces seguidas la confirmación del pago
- **THEN** se registra un solo gasto

#### Scenario: Saldo en cero
- **WHEN** un pago deja el saldo en $0
- **THEN** el préstamo no tiene cuota pendiente y su estado es "Al día"

### Requirement: Etiquetas reservadas para préstamos
"Préstamos" y "Cuota" SHALL ser etiquetas del sistema que el pago de una cuota asigna sola. No SHALL aparecer en el formulario manual de movimientos y el usuario SHALL NOT crear ni renombrar una etiqueta a esos nombres, sin distinguir mayúsculas ni tildes.

#### Scenario: Formulario manual
- **WHEN** el usuario abre "Nuevo Movimiento"
- **THEN** "Préstamos" y "Cuota" no están entre las etiquetas ni entre las categorías

#### Scenario: Nombre reservado en Ajustes
- **WHEN** el usuario intenta guardar una etiqueta llamada "prestamos"
- **THEN** ve un mensaje de que el nombre está reservado y la etiqueta no se guarda

#### Scenario: Nombre reservado en la configuración inicial
- **WHEN** el usuario agrega "Préstamos" como etiqueta propia
- **THEN** la etiqueta no se agrega

#### Scenario: Grupo homónimo anterior
- **GIVEN** un usuario con una etiqueta propia cualquiera
- **WHEN** la renombra o la borra
- **THEN** los pagos de préstamos conservan las etiquetas "Préstamos" y "Cuota"
