# Spec Delta

## MODIFIED Requirements

### Requirement: Formulario de nuevo préstamo
La vista SHALL ofrecer abrir un panel inferior "Nuevo Préstamo" desde el botón de agregar de la lista y desde el acceso rápido al final de ella. El panel SHALL tener, en este orden: banco o entidad, label, valor desembolsado inicial, plazo total en cuotas, valor pendiente, valor de la cuota mensual, día de pago y próxima cuota número. Label y próxima cuota SHALL ser opcionales; los demás, obligatorios. Guardar SHALL agregar el préstamo a la lista.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Nuevo" en la cabecera de la lista
- **THEN** se abre el panel "Nuevo Préstamo" con los campos vacíos
- **AND** el campo label aparece debajo del de banco

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra
- **AND** la lista y los totales no cambian

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario pulsa "Guardar Préstamo" con el banco, el valor desembolsado, el plazo, el valor pendiente, la cuota o el día de pago vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta
- **AND** el panel sigue abierto

#### Scenario: Label vacío
- **WHEN** el usuario llena los campos obligatorios, deja el label vacío y pulsa "Guardar Préstamo"
- **THEN** no aparece error por el label
- **AND** el panel se cierra y la lista incluye el préstamo

#### Scenario: Fallo al guardar
- **WHEN** el préstamo no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva
