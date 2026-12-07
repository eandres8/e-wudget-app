# Spec Delta

## MODIFIED Requirements

### Requirement: Panel de filtros
El botón "Filtros" SHALL abrir un bottom sheet modal con dos grupos de opciones excluyentes: tipo de movimiento ("Todos", "Ingresos", "Egresos") y lugar ("Todos los lugares", un botón por cada grupo registrado en la app y el grupo reservado "Préstamo", sin repetirlo). Al abrirse, SHALL mostrar los filtros aplicados en ese momento.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Filtros"
- **THEN** se abre el panel con "Todos" y "Todos los lugares" seleccionados si no hay filtros aplicados

#### Scenario: Lugares reales
- **WHEN** el usuario tiene registrados los grupos "Mi Casa" y "Apto 302" y abre el panel
- **THEN** los lugares ofrecidos son "Todos los lugares", "Mi Casa", "Apto 302" y "Préstamo"

#### Scenario: Filtrar los pagos de préstamos
- **WHEN** el usuario aplica el lugar "Préstamo"
- **THEN** la lista y la tarjeta solo consideran los pagos de préstamos del período

#### Scenario: Reabrir con filtros aplicados
- **WHEN** hay aplicado el filtro "Egresos" y el usuario abre el panel
- **THEN** "Egresos" aparece seleccionado
