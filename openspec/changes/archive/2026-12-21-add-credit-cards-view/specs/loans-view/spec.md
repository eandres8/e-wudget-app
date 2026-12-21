# Spec Delta

## MODIFIED Requirements

### Requirement: Acceso desde el menú inferior
El menú inferior SHALL ofrecer una pestaña "Préstamos" con el ícono de banco, ubicada entre "Inicio" y "Tarjetas". Al pulsarla, la app SHALL mostrar la vista de préstamos y marcar esa pestaña como activa.

#### Scenario: Abrir la vista
- **WHEN** el usuario está en Inicio y pulsa la pestaña "Préstamos"
- **THEN** la app muestra la vista de préstamos
- **AND** la pestaña "Préstamos" aparece como activa y "Inicio" deja de estarlo

#### Scenario: Orden de las pestañas
- **WHEN** el usuario mira el menú inferior
- **THEN** las pestañas aparecen en el orden Inicio, Préstamos, Tarjetas, Ajustes
