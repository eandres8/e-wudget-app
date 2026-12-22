# Spec Delta

## MODIFIED Requirements

### Requirement: Los datos sobreviven a la actualización
Una migración SHALL conservar los datos del usuario existentes en la base de la versión anterior, adaptándolos al esquema nuevo cuando este cambie su forma.

#### Scenario: Movimientos y grupos tras renombrar lugares
- **GIVEN** una base en la versión 3 con lugares y movimientos guardados
- **WHEN** la app la actualiza a la última versión
- **THEN** todos los movimientos siguen presentes con sus valores
- **AND** cada lugar queda como una etiqueta del usuario con el mismo nombre
- **AND** cada movimiento queda asociado a la etiqueta de su lugar

#### Scenario: Perfil y configuración
- **GIVEN** una base en una versión anterior con el perfil y la marca de configuración inicial guardados
- **WHEN** la app la actualiza a la última versión
- **THEN** el perfil y la marca siguen disponibles sin cambios

#### Scenario: Etiquetas del sistema sembradas
- **WHEN** la app abre una base nueva o actualizada desde una versión anterior a las etiquetas
- **THEN** existen las etiquetas del sistema "Préstamos", "Tarjeta de Crédito" y "Cuota"
