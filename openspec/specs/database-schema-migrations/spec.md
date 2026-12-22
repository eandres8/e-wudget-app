# database-schema-migrations Specification

## Purpose

Garantiza que la base de datos local de la app se actualice desde cualquier versión de esquema anterior hasta la actual sin perder los datos del usuario, de modo que publicar una versión nueva de la app nunca afecte a las instalaciones existentes.

## Requirements

### Requirement: Actualización en orden desde cualquier versión
Al abrir la base, el sistema SHALL aplicar solo las migraciones posteriores a la versión que la base declara, en orden ascendente, y SHALL dejar registrada la versión resultante.

#### Scenario: Instalación nueva
- **WHEN** la app abre una base inexistente
- **THEN** se aplican todas las migraciones en orden
- **AND** la versión registrada es la de la última migración

#### Scenario: Instalación antigua
- **WHEN** la app abre una base que quedó en una versión intermedia
- **THEN** se aplican únicamente las migraciones faltantes
- **AND** la versión registrada es la de la última migración

#### Scenario: Base ya actualizada
- **WHEN** la app abre una base en la última versión
- **THEN** no se ejecuta ninguna migración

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

### Requirement: Migración atómica
Cada migración SHALL aplicarse junto con el registro de su versión de forma atómica: si falla, la base SHALL quedar en la versión anterior sin cambios parciales.

#### Scenario: Migración que falla
- **WHEN** una migración lanza un error a mitad de su ejecución
- **THEN** ninguno de sus cambios queda aplicado
- **AND** la versión registrada sigue siendo la anterior
- **AND** la apertura de la base informa el error

### Requirement: Lista de migraciones consistente
La lista de migraciones SHALL comenzar en la versión 1 y avanzar de uno en uno, sin huecos ni repeticiones.

#### Scenario: Versiones contiguas
- **WHEN** se revisa la lista de migraciones
- **THEN** sus versiones son 1, 2, 3, … en orden estrictamente creciente
