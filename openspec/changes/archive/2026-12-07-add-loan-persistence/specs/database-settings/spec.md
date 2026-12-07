# Spec Delta

## MODIFIED Requirements

### Requirement: Confirmación escrita del borrado
"Eliminar archivo SQLite" SHALL abrir un modal que explica que se borrarán todos los grupos, servicios, movimientos y préstamos, y que pide escribir el nombre del archivo (`ewudget.db`). El botón de eliminar SHALL estar desactivado hasta que el texto coincida exactamente, sin contar espacios al inicio o al final y distinguiendo mayúsculas. Cerrar el modal SHALL borrar el texto escrito.

#### Scenario: Aviso sobre préstamos
- **WHEN** el usuario abre el modal de borrado
- **THEN** el mensaje menciona que también se borrarán los préstamos

#### Scenario: Texto incorrecto
- **WHEN** el usuario escribe "ewudget" o "EWUDGET.DB" en el modal
- **THEN** el botón de eliminar sigue desactivado

#### Scenario: Texto correcto
- **WHEN** el usuario escribe "ewudget.db"
- **THEN** el botón de eliminar se activa

#### Scenario: Cancelar
- **WHEN** el usuario pulsa "Cancelar", pulsa fuera del modal o usa el botón atrás de Android
- **THEN** el modal se cierra y no se borra ningún dato
- **AND** al volver a abrirlo el campo está vacío
