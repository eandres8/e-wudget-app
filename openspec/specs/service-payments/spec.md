# service-payments Specification

## Purpose

Define cómo un egreso se enlaza con el servicio mensual que paga, y cómo esos enlaces forman el historial de pagos del servicio que permite estimar el siguiente.

## Requirements

### Requirement: Servicio opcional al registrar un egreso
El formulario "Nuevo Movimiento" SHALL ofrecer, cuando el tipo es egreso, el campo "Servicio (opcional)" con los servicios del catálogo. El usuario puede elegir uno o ninguno, y SHALL poder quitar la elección. La ausencia de servicio SHALL NOT impedir guardar.

#### Scenario: Registrar el pago de un servicio
- **WHEN** el usuario registra un egreso de $180.000 y elige "Luz / Energía"
- **THEN** el movimiento queda guardado y enlazado a "Luz / Energía"

#### Scenario: Sin servicio
- **WHEN** el usuario registra un egreso sin elegir servicio
- **THEN** el movimiento se guarda sin enlace

#### Scenario: Quitar la elección
- **WHEN** el usuario pulsa de nuevo el servicio elegido
- **THEN** ningún servicio queda elegido

#### Scenario: Elegir otro servicio
- **WHEN** "Agua" está elegido y el usuario pulsa "Internet"
- **THEN** solo "Internet" queda elegido

### Requirement: Un ingreso no paga servicios
Un ingreso SHALL NOT poder enlazarse a un servicio. El campo "Servicio (opcional)" SHALL NOT mostrarse cuando el tipo es ingreso.

#### Scenario: Cambiar a ingreso
- **WHEN** el usuario elige un servicio y luego cambia el tipo a ingreso
- **THEN** el campo desaparece y el servicio deja de estar elegido, aunque vuelva a egreso

### Requirement: Servicios disponibles al día
El campo SHALL mostrar los servicios del catálogo tal como están al abrir el formulario. Cuando el catálogo no tiene servicios, el campo SHALL NOT mostrarse.

#### Scenario: Servicio creado en Ajustes
- **WHEN** el usuario crea "Telefonía" en Ajustes y abre "Nuevo Movimiento"
- **THEN** "Telefonía" aparece entre los servicios

#### Scenario: Servicio elegido y luego borrado
- **WHEN** el usuario deja un servicio elegido, lo borra en Ajustes y abre de nuevo el formulario
- **THEN** el servicio no aparece ni queda elegido

#### Scenario: Catálogo vacío
- **WHEN** no hay ningún servicio
- **THEN** el formulario no muestra el campo

### Requirement: Invitación a elegir el servicio
Con la categoría "Servicios" o "Vivienda" elegida y ningún servicio elegido, el campo SHALL mostrar el texto "Elige el servicio para estimar su próximo pago". La categoría SHALL NOT elegir un servicio por su cuenta.

#### Scenario: Categoría Servicios
- **WHEN** el usuario elige la categoría "Servicios" sin elegir servicio
- **THEN** ve la invitación y ningún servicio queda elegido

#### Scenario: Otra categoría
- **WHEN** el usuario elige la categoría "Mercado"
- **THEN** el campo sigue disponible, sin la invitación

### Requirement: El movimiento nombra el servicio
Un movimiento enlazado a un servicio SHALL mostrar en la lista de movimientos el nombre que tenía el servicio al registrarlo, en lugar del nombre de la categoría.

#### Scenario: Detalle del movimiento
- **WHEN** el usuario registra un egreso de categoría "Servicios" enlazado a "Agua"
- **THEN** su fila muestra "Agua" como detalle

### Requirement: Historial de pagos de un servicio
Los pagos de un servicio SHALL ser los egresos enlazados a él, con su valor y fecha, y conservarse entre sesiones. Los movimientos sin enlace SHALL NOT contar como pagos de ningún servicio, aunque su concepto lo nombre.

#### Scenario: Solo cuentan los enlazados
- **WHEN** hay un egreso enlazado a "Luz / Energía" y otro sin enlace con concepto "Recibo de luz"
- **THEN** el historial de "Luz / Energía" contiene solo el primero

#### Scenario: Reiniciar la app
- **WHEN** el usuario cierra y vuelve a abrir la app
- **THEN** los pagos siguen enlazados a su servicio

### Requirement: Borrar un servicio conserva sus movimientos
Borrar un servicio con pagos SHALL conservar esos movimientos, con su valor, fecha y detalle, y quitarles el enlace. Los totales de los periodos SHALL NOT cambiar.

#### Scenario: Borrar un servicio con pagos
- **WHEN** el usuario borra "Internet", que tiene dos pagos
- **THEN** el servicio desaparece del catálogo y los dos movimientos siguen en la lista con los mismos valores

### Requirement: Conservar los movimientos anteriores
Al actualizar la app, los movimientos existentes SHALL conservarse sin servicio enlazado, junto con sus etiquetas y su enlace a préstamos.

#### Scenario: Actualizar con datos
- **WHEN** se actualiza una base con movimientos, etiquetas y pagos de préstamos
- **THEN** todos se conservan y ninguno tiene servicio
