# Spec Delta

## ADDED Requirements

### Requirement: Sección de préstamos cerrados
Cuando existan préstamos cerrados, la vista SHALL mostrarlos en una sección "Cerrados" al final de la lista, del cierre más reciente al más antiguo, con la insignia "Cerrado". Cada tarjeta SHALL abrir su detalle. Sin préstamos cerrados, la sección SHALL NOT mostrarse.

#### Scenario: Préstamo cerrado
- **WHEN** el usuario cierra un préstamo
- **THEN** deja la lista de abiertos y aparece en "Cerrados" con la insignia "Cerrado"

#### Scenario: Sin cerrados
- **WHEN** no hay préstamos cerrados
- **THEN** la vista no muestra la sección "Cerrados"

### Requirement: Lista vacía y errores de lectura
Sin préstamos abiertos, la vista SHALL mostrar un mensaje de que no hay préstamos activos junto a los accesos para agregar uno. Si los préstamos no se pueden leer, SHALL mostrar un mensaje de error en lugar de la lista.

#### Scenario: Primera vez
- **WHEN** el usuario abre la vista sin haber creado préstamos
- **THEN** ve el mensaje de lista vacía y el acceso para agregar
- **AND** el resumen muestra $0, "0 activos" y "0 bancos"

#### Scenario: Lectura fallida
- **WHEN** los préstamos no se pueden leer
- **THEN** la vista muestra un mensaje de error

### Requirement: Día de pago y número de cuota
El día de pago SHALL ser un entero de 1 a 31. La próxima cuota SHALL ser un entero desde 1, y SHALL valer 1 si se deja vacía.

#### Scenario: Valores fuera de rango
- **WHEN** el usuario escribe 32 como día de pago o 0 como próxima cuota y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Próxima cuota vacía
- **WHEN** el usuario guarda un préstamo sin indicar la próxima cuota
- **THEN** la próxima cuota del préstamo es la #1

## MODIFIED Requirements

### Requirement: Resumen de préstamos
La vista SHALL mostrar una tarjeta de resumen con el saldo total pendiente, la cuota mensual total, la cantidad de préstamos activos y la de bancos. Solo SHALL contar los préstamos abiertos. La cuota total SHALL excluir los préstamos con saldo cero, y los bancos SHALL contarse sin repetir, sin distinguir mayúsculas. Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Totales de la lista
- **WHEN** la lista contiene préstamos de tres bancos con saldos de $14.200.000, $7.850.000 y $2.600.000 y cuotas de $620.000, $340.000 y $160.000
- **THEN** la tarjeta muestra un saldo total pendiente de $24.650.000
- **AND** muestra una cuota mensual total de $1.120.000
- **AND** muestra "3 activos" y "3 bancos"

#### Scenario: Singular
- **WHEN** la lista contiene un solo préstamo
- **THEN** la tarjeta indica "1 activo" y "1 banco"

#### Scenario: Dos préstamos del mismo banco
- **WHEN** hay dos préstamos abiertos de "Davivienda"
- **THEN** la tarjeta indica "2 activos" y "1 banco"

#### Scenario: Cerrados y saldados
- **WHEN** hay un préstamo cerrado y otro abierto con saldo $0
- **THEN** el cerrado no cuenta en ninguna cifra
- **AND** el saldado cuenta como activo pero no suma a la cuota mensual total

### Requirement: Formulario de nuevo préstamo
La vista SHALL ofrecer abrir un panel inferior "Nuevo Préstamo" desde el botón de agregar de la lista y desde el acceso rápido al final de ella. El panel SHALL tener, en este orden: banco o entidad, label, valor pendiente, valor de la cuota mensual, día de pago y próxima cuota número. Label y próxima cuota SHALL ser opcionales; los demás, obligatorios. Guardar SHALL agregar el préstamo a la lista.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Nuevo" en la cabecera de la lista
- **THEN** se abre el panel "Nuevo Préstamo" con los campos vacíos
- **AND** el campo label aparece debajo del de banco

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra
- **AND** la lista y los totales no cambian

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario pulsa "Guardar Préstamo" con el banco, el valor pendiente, la cuota o el día de pago vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta
- **AND** el panel sigue abierto

#### Scenario: Label vacío
- **WHEN** el usuario llena los campos obligatorios, deja el label vacío y pulsa "Guardar Préstamo"
- **THEN** no aparece error por el label
- **AND** el panel se cierra y la lista incluye el préstamo

#### Scenario: Fallo al guardar
- **WHEN** el préstamo no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

## REMOVED Requirements

### Requirement: Datos de demostración en esta etapa
**Reason**: Los préstamos ya se guardan en la base de datos.
**Migration**: Ninguna. Los datos de demostración nunca se guardaron; ver `loan-lifecycle`.
