# Spec Delta

## ADDED Requirements

### Requirement: Confirmación escrita del borrado
"Eliminar archivo SQLite" SHALL abrir un modal que explica que se borrarán todos los grupos, servicios y movimientos, y que pide escribir el nombre del archivo (`ewudget.db`). El botón de eliminar SHALL estar desactivado hasta que el texto coincida exactamente, sin contar espacios al inicio o al final y distinguiendo mayúsculas. Cerrar el modal SHALL borrar el texto escrito.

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

### Requirement: Fallo del borrado
Si el borrado de la base falla, el modal SHALL seguir abierto con un mensaje de error, la app SHALL seguir en Ajustes y el usuario SHALL poder intentarlo de nuevo.

#### Scenario: Borrado fallido
- **WHEN** el usuario confirma el borrado y el archivo no se puede borrar
- **THEN** el modal muestra "No se pudo eliminar la base de datos. Intenta de nuevo."
- **AND** la app no muestra la configuración inicial

## RENAMED Requirements

- FROM: `### Requirement: Eliminación simulada de la base de datos`
- TO: `### Requirement: Eliminación de la base de datos`

## MODIFIED Requirements

### Requirement: Eliminación de la base de datos
La sección SHALL ofrecer, en una tarjeta de peligro, "Eliminar archivo SQLite". Confirmar la acción con la confirmación escrita SHALL borrar el archivo de la base local del dispositivo y crear una base nueva con el esquema vigente, sin grupos, servicios ni movimientos. Mientras se borra, el botón SHALL mostrar que la acción está en curso y no SHALL aceptar otra pulsación. Al terminar bien, la app SHALL mostrar la configuración inicial.

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar archivo SQLite", escribe "ewudget.db" y confirma
- **THEN** se borran todos los grupos, servicios y movimientos
- **AND** la versión del esquema de la base nueva es la vigente
- **AND** se muestra el paso 1 de la configuración inicial

#### Scenario: Conservar los datos
- **WHEN** el usuario pulsa "Eliminar archivo SQLite" y luego "Cancelar"
- **THEN** el modal se cierra y no ocurre ningún otro cambio

#### Scenario: Doble pulsación
- **WHEN** el usuario pulsa el botón de eliminar dos veces seguidas
- **THEN** la base se borra una sola vez
