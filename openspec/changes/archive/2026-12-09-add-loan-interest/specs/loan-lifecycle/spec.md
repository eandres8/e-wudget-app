# Spec Delta

## MODIFIED Requirements

### Requirement: Persistencia de préstamos
La app SHALL guardar cada préstamo en la base de datos local con banco, label, valor pendiente, cuota mensual, día de pago, número de la próxima cuota y su vencimiento, y con el valor desembolsado y el plazo total cuando se conocen. Los préstamos SHALL seguir disponibles al reabrir la app.

#### Scenario: Reinicio de la app
- **WHEN** el usuario crea un préstamo, cierra la app por completo y la vuelve a abrir
- **THEN** el préstamo aparece con los mismos datos

#### Scenario: Instalación existente
- **GIVEN** una instalación anterior con movimientos y grupos
- **WHEN** se actualiza la app
- **THEN** los movimientos y grupos se conservan sin cambios
- **AND** no hay ningún préstamo registrado

#### Scenario: Préstamo anterior sin datos del crédito
- **GIVEN** un préstamo guardado antes de que existieran el desembolso y el plazo
- **WHEN** se actualiza la app
- **THEN** el préstamo conserva sus datos y pagos, sin desembolso ni plazo
