# amount-entry Specification

## Purpose

Define cómo se escribe un monto en pesos en los formularios de la app: con punto de miles a la vista, solo con dígitos y sin centavos, para que lo tecleado se lea como los montos que la app muestra después.

## Requirements

### Requirement: Formato visible del monto
Los campos de monto SHALL mostrar el valor con punto como separador de miles mientras se escribe, por ejemplo "1.200.000". El valor que el formulario guarda SHALL ser solo los dígitos, por ejemplo "1200000".

#### Scenario: Escribir un monto
- **WHEN** el usuario escribe 1200000 en un campo de monto
- **THEN** el campo muestra "1.200.000"
- **AND** el formulario usa el valor 1200000

#### Scenario: Campo con valor inicial
- **WHEN** se abre un formulario cuyo monto vale 13580000
- **THEN** el campo muestra "13.580.000"

#### Scenario: Borrar dígitos
- **WHEN** el campo muestra "1.200.000" y el usuario borra el último dígito
- **THEN** el campo muestra "120.000"

### Requirement: Solo dígitos
Los campos de monto SHALL aceptar solo dígitos. Cualquier otro carácter escrito o pegado SHALL ignorarse, y un campo sin dígitos SHALL quedar vacío.

#### Scenario: Letras y símbolos
- **WHEN** el usuario escribe "12a$-3" en un campo de monto
- **THEN** el campo muestra "123"

#### Scenario: Pegar un monto con formato
- **WHEN** el usuario pega "$ 1.200.000" en un campo de monto
- **THEN** el campo muestra "1.200.000"

### Requirement: Sin centavos
Los campos de monto SHALL representar pesos enteros. Al pegar un valor con separador decimal, SHALL descartarse la coma y todo lo que le sigue.

#### Scenario: Pegar un valor con centavos
- **WHEN** el usuario pega "1.200.000,50" en un campo de monto
- **THEN** el campo muestra "1.200.000"

### Requirement: Sin ceros a la izquierda ni exceso de dígitos
Los campos de monto SHALL quitar los ceros a la izquierda y SHALL aceptar como máximo 12 dígitos; los dígitos de más SHALL ignorarse.

#### Scenario: Ceros a la izquierda
- **WHEN** el usuario escribe "0012" en un campo de monto
- **THEN** el campo muestra "12"

#### Scenario: Más de 12 dígitos
- **WHEN** el campo ya tiene 12 dígitos y el usuario escribe otro
- **THEN** el campo conserva los mismos 12 dígitos
