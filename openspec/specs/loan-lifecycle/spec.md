# loan-lifecycle Specification

## Purpose

Define las reglas de un préstamo guardado en la app: cómo se calculan sus cuotas y su estado, qué ocurre al pagar, cerrar o eliminar, y cómo se reflejan sus pagos en los movimientos.

## Requirements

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

### Requirement: Calendario de cuotas
Al crear un préstamo, la primera cuota SHALL vencer en la próxima fecha que coincida con el día de pago, contando el día de hoy. En un mes sin ese día, SHALL vencer el último día del mes. Cada pago SHALL avanzar el número de cuota en uno y el vencimiento al mes siguiente, conservando el día de pago original.

#### Scenario: Día de pago posterior a hoy
- **WHEN** el 7 de diciembre de 2026 se crea un préstamo con día de pago 12
- **THEN** la próxima cuota vence el 12 de diciembre de 2026

#### Scenario: Día de pago ya pasado
- **WHEN** el 7 de diciembre de 2026 se crea un préstamo con día de pago 5
- **THEN** la próxima cuota vence el 5 de enero de 2027

#### Scenario: Día de pago hoy
- **WHEN** el 7 de diciembre de 2026 se crea un préstamo con día de pago 7
- **THEN** la próxima cuota vence el 7 de diciembre de 2026

#### Scenario: Mes corto
- **GIVEN** un préstamo con día de pago 31 cuya cuota vence el 31 de enero de 2027
- **WHEN** se paga esa cuota y luego la siguiente
- **THEN** los vencimientos son el 28 de febrero y después el 31 de marzo de 2027

### Requirement: Estado de pago calculado
El estado de un préstamo abierto SHALL calcularse con la fecha de hoy: "En mora" si la próxima cuota venció antes de hoy; "Pendiente" si vence entre hoy y el fin del mes en curso; "Al día" si vence en un mes posterior o si el saldo es cero.

#### Scenario: Cuota vencida
- **WHEN** la próxima cuota venció ayer
- **THEN** el estado es "En mora"

#### Scenario: Vence hoy
- **WHEN** la próxima cuota vence hoy
- **THEN** el estado es "Pendiente"

#### Scenario: Vence el mes siguiente
- **WHEN** la próxima cuota vence en el mes siguiente
- **THEN** el estado es "Al día"

#### Scenario: Cuotas atrasadas
- **GIVEN** un préstamo con dos cuotas vencidas
- **WHEN** el usuario paga una
- **THEN** la siguiente cuota pendiente es la segunda vencida y el estado sigue "En mora"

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

### Requirement: Cierre de un préstamo
Cerrar un préstamo SHALL marcarlo como cerrado con la fecha del cierre y conservar el préstamo y sus pagos. SHALL permitirse aunque quede saldo. Un préstamo cerrado SHALL NOT admitir pagos ni cambios, y SHALL NOT sumar en los totales.

#### Scenario: Cerrar con saldo
- **WHEN** el usuario cierra un préstamo con saldo $2.600.000 y dos pagos
- **THEN** el préstamo queda cerrado
- **AND** sus dos pagos siguen en los movimientos y en su historial

### Requirement: Eliminación de un préstamo
Eliminar un préstamo, abierto o cerrado, SHALL borrar el préstamo y todos los movimientos de sus pagos. El borrado SHALL ser completo o no ocurrir. Los demás movimientos SHALL conservarse.

#### Scenario: Eliminar con pagos
- **WHEN** el usuario elimina un préstamo con 4 pagos
- **THEN** el préstamo y esos 4 movimientos desaparecen
- **AND** los totales de los meses de esos pagos dejan de contarlos

#### Scenario: Fallo al eliminar
- **WHEN** el borrado no se puede completar
- **THEN** el préstamo y sus pagos siguen presentes
