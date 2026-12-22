# movement-tags Specification

## Purpose

Define las etiquetas con las que se clasifican los movimientos: el catálogo del usuario y el del sistema, su administración en Ajustes, su asignación opcional al registrar un movimiento con un máximo de tres, y cómo se conservan en cada movimiento.

## Requirements

### Requirement: Etiquetas del usuario y del sistema
La app SHALL manejar dos tipos de etiqueta. Las del usuario se crean, editan y borran libremente. Las del sistema son "Préstamos", "Tarjeta de Crédito" y "Cuota": siempre existen, SHALL NOT poder editarse ni borrarse y SHALL NOT poder crearse como etiqueta propia con ese nombre, sin distinguir mayúsculas ni tildes.

#### Scenario: Las del sistema siempre existen
- **WHEN** la app abre una base recién creada o recién configurada
- **THEN** existen "Préstamos", "Tarjeta de Crédito" y "Cuota", marcadas como del sistema

#### Scenario: Nombre reservado
- **WHEN** el usuario intenta guardar una etiqueta llamada "prestamos" o "cuota"
- **THEN** ve un mensaje de que el nombre está reservado y la etiqueta no se guarda

#### Scenario: Renombrar hacia un nombre reservado
- **WHEN** el usuario edita una etiqueta propia y la renombra a "Tarjeta de credito"
- **THEN** ve el mensaje de nombre reservado y la etiqueta conserva su nombre

### Requirement: Administrar etiquetas en Ajustes
La sección "Etiquetas" de Ajustes SHALL permitir agregar, editar y borrar etiquetas del usuario, con nombre, descripción e ícono. Un nombre vacío SHALL rechazarse con un mensaje. Las etiquetas del sistema SHALL mostrarse sin acciones de editar ni borrar. Se puede borrar cualquier etiqueta propia, incluida la última.

#### Scenario: Agregar una etiqueta
- **WHEN** el usuario escribe "Ahorro" y la guarda
- **THEN** "Ahorro" aparece en la lista de etiquetas

#### Scenario: Nombre vacío
- **WHEN** el usuario intenta guardar una etiqueta sin nombre
- **THEN** se muestra "Ingresa un nombre" y no se guarda

#### Scenario: Etiquetas del sistema solo informativas
- **WHEN** el usuario ve la lista de etiquetas
- **THEN** "Préstamos", "Tarjeta de Crédito" y "Cuota" aparecen identificadas como del sistema
- **AND** no ofrecen editar ni borrar

#### Scenario: Borrar la última etiqueta propia
- **WHEN** solo queda una etiqueta propia y el usuario la borra
- **THEN** la etiqueta desaparece de la lista

### Requirement: Renombrar una etiqueta alcanza a sus movimientos
Cambiar el nombre, la descripción o el ícono de una etiqueta SHALL reflejarse en todos los movimientos que la tienen, sin reescribirlos.

#### Scenario: Renombrar
- **GIVEN** tres movimientos etiquetados "Comida"
- **WHEN** el usuario renombra la etiqueta a "Mercado"
- **THEN** los tres movimientos muestran "Mercado"

### Requirement: Borrar una etiqueta propia
Borrar una etiqueta del usuario SHALL quitarla de todos los movimientos que la tienen. Los movimientos SHALL conservarse con sus demás etiquetas, o sin ninguna.

#### Scenario: Borrar una etiqueta en uso
- **GIVEN** un movimiento con las etiquetas "Casa" y "Comida"
- **WHEN** el usuario borra "Comida"
- **THEN** el movimiento sigue existiendo con la etiqueta "Casa"

### Requirement: Etiquetas opcionales al registrar un movimiento
El formulario de nuevo movimiento SHALL ofrecer las etiquetas del usuario para marcar o desmarcar, y SHALL NOT exigir ninguna. Un movimiento SHALL poder registrarse con 0 a 3 etiquetas. Las etiquetas del sistema SHALL NOT aparecer en el formulario.

#### Scenario: Sin etiquetas
- **WHEN** el usuario registra un movimiento sin marcar ninguna etiqueta
- **THEN** el movimiento se guarda sin etiquetas

#### Scenario: Varias etiquetas
- **WHEN** el usuario marca "Comida" y "Familia" y registra el movimiento
- **THEN** el movimiento se guarda con ambas etiquetas

#### Scenario: Etiquetas del sistema ocultas
- **WHEN** el usuario abre "Nuevo Movimiento"
- **THEN** "Préstamos", "Tarjeta de Crédito" y "Cuota" no están entre las etiquetas ofrecidas

### Requirement: Máximo de tres etiquetas por movimiento
Un movimiento SHALL tener como máximo 3 etiquetas, contando las del sistema. Al alcanzar el máximo, el formulario SHALL impedir marcar otra etiqueta y SHALL indicar el límite, sin perder las ya marcadas.

#### Scenario: Cuarta etiqueta
- **GIVEN** el usuario marcó tres etiquetas en el formulario
- **WHEN** intenta marcar una cuarta
- **THEN** la cuarta no se marca y se indica que el máximo es 3

#### Scenario: Liberar un cupo
- **GIVEN** tres etiquetas marcadas
- **WHEN** el usuario desmarca una y marca otra
- **THEN** el movimiento queda con tres etiquetas

### Requirement: Las etiquetas se guardan con el movimiento
Las etiquetas de un movimiento SHALL guardarse junto con él, de forma que ambos se guarden o ninguno, y SHALL seguir disponibles al reabrir la app. Cada fila de movimiento SHALL mostrar sus etiquetas donde antes mostraba el grupo.

#### Scenario: Reinicio de la app
- **WHEN** el usuario registra un movimiento con "Casa", cierra la app por completo y la vuelve a abrir
- **THEN** el movimiento aparece con la etiqueta "Casa"

#### Scenario: Fallo al guardar
- **WHEN** el movimiento no se puede guardar
- **THEN** no queda ninguna etiqueta asociada a un movimiento inexistente

### Requirement: Etiquetas automáticas en movimientos reservados
Los movimientos que la app genera por sí sola SHALL recibir sus etiquetas del sistema sin intervención del usuario, y el usuario SHALL NOT poder quitarlas ni agregar otras. El pago de una cuota de préstamo SHALL llevar "Préstamos" y "Cuota". "Tarjeta de Crédito" queda reservada para los movimientos de tarjeta.

#### Scenario: Pago de cuota de préstamo
- **WHEN** el usuario confirma el pago de una cuota de un préstamo
- **THEN** el gasto registrado tiene las etiquetas "Préstamos" y "Cuota"

#### Scenario: Movimiento reservado inmutable
- **WHEN** el usuario consulta un movimiento de pago de préstamo
- **THEN** no hay forma de quitarle sus etiquetas ni agregarle otras
