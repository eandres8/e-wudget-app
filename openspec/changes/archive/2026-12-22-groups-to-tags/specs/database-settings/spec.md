# Spec Delta

## MODIFIED Requirements

### Requirement: Pestaña de base de datos en Ajustes
La pantalla de Ajustes SHALL ofrecer una tercera sección llamada "Datos", junto a "Etiquetas" y "Servicios". Al seleccionarla, SHALL mostrar la información de la base de datos y el panel de contraseña, y SHALL ocultar el formulario y la lista de catálogo.

#### Scenario: Abrir la sección
- **WHEN** el usuario pulsa "Datos" en el selector de Ajustes
- **THEN** se muestran la tarjeta de información y el panel de contraseña
- **AND** no se muestran el formulario ni la lista de etiquetas o servicios

#### Scenario: Volver al catálogo
- **WHEN** el usuario está en "Datos" y pulsa "Etiquetas"
- **THEN** se muestran de nuevo el formulario y la lista de etiquetas

### Requirement: Información de la base de datos
La sección SHALL mostrar datos reales de la base de datos local: el nombre de la base (el alias elegido en la configuración inicial más `.db`, o `ewudget.db` si no hay alias), su tamaño legible (KB o MB), la cantidad de etiquetas del usuario, de servicios y de movimientos, y la versión del esquema. Las etiquetas del sistema SHALL NOT contarse. Los datos SHALL leerse al abrir la sección.

#### Scenario: Datos existentes
- **WHEN** hay 3 etiquetas del usuario, 5 servicios y 24 movimientos guardados y el usuario abre la sección
- **THEN** la tarjeta muestra 3 etiquetas, 5 servicios y 24 movimientos
- **AND** muestra un tamaño mayor que cero

#### Scenario: Nombre elegido
- **WHEN** el usuario eligió el alias "Mi-Casa" en la configuración inicial y abre la sección
- **THEN** la tarjeta muestra "Mi-Casa.db" como nombre de la base

#### Scenario: Instalación sin alias
- **WHEN** la configuración inicial se completó antes de existir el alias y el usuario abre la sección
- **THEN** la tarjeta muestra "ewudget.db" como nombre de la base

#### Scenario: Cambios hechos en otras secciones
- **WHEN** el usuario crea una etiqueta en "Etiquetas" y luego abre "Datos"
- **THEN** el contador de etiquetas incluye la nueva etiqueta

#### Scenario: Lectura fallida
- **WHEN** no se puede leer la información de la base de datos
- **THEN** la sección muestra un mensaje de error en lugar de los contadores

### Requirement: Eliminación de la base de datos
La sección SHALL ofrecer, en una tarjeta de peligro, "Eliminar archivo SQLite". Confirmar la acción con la confirmación escrita SHALL borrar la base local del dispositivo y crear una base nueva con el esquema vigente, sin etiquetas propias, servicios ni movimientos. Mientras se borra, el botón SHALL mostrar que la acción está en curso y no SHALL aceptar otra pulsación. Al terminar bien, la app SHALL mostrar la configuración inicial.

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar archivo SQLite", escribe el nombre de la base (por ejemplo "Mi-Casa.db") y confirma
- **THEN** se borran todas las etiquetas propias, servicios y movimientos
- **AND** la versión del esquema de la base nueva es la vigente
- **AND** se muestra el paso 1 de la configuración inicial

#### Scenario: Conservar los datos
- **WHEN** el usuario pulsa "Eliminar archivo SQLite" y luego "Cancelar"
- **THEN** el modal se cierra y no ocurre ningún otro cambio

#### Scenario: Doble pulsación
- **WHEN** el usuario pulsa el botón de eliminar dos veces seguidas
- **THEN** la base se borra una sola vez

### Requirement: Confirmación escrita del borrado
"Eliminar archivo SQLite" SHALL abrir un modal que explica que se borrarán todas las etiquetas, servicios, movimientos y préstamos, y que pide escribir el nombre de la base (el alias más `.db`, por ejemplo `Mi-Casa.db`; `ewudget.db` si no hay alias). El botón de eliminar SHALL estar desactivado hasta que el texto coincida exactamente, sin contar espacios al inicio o al final y distinguiendo mayúsculas. Cerrar el modal SHALL borrar el texto escrito.

#### Scenario: Aviso sobre préstamos
- **WHEN** el usuario abre el modal de borrado
- **THEN** el mensaje menciona que también se borrarán los préstamos

#### Scenario: Texto incorrecto
- **WHEN** el alias es "Mi-Casa" y el usuario escribe "Mi-Casa" o "MI-CASA.DB" en el modal
- **THEN** el botón de eliminar sigue desactivado

#### Scenario: Texto correcto
- **WHEN** el alias es "Mi-Casa" y el usuario escribe "Mi-Casa.db"
- **THEN** el botón de eliminar se activa

#### Scenario: Cancelar
- **WHEN** el usuario pulsa "Cancelar", pulsa fuera del modal o usa el botón atrás de Android
- **THEN** el modal se cierra y no se borra ningún dato
- **AND** al volver a abrirlo el campo está vacío
