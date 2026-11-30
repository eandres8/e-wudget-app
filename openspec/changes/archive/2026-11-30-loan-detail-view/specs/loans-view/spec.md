# Spec Delta

## MODIFIED Requirements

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
