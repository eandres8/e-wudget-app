## Purpose

Permite al usuario consultar en Ajustes qué guarda la base de datos local de la app, y ofrece los flujos de contraseña y eliminación de la base de datos, que por ahora son simulados.

## ADDED Requirements

### Requirement: Pestaña de base de datos en Ajustes
La pantalla de Ajustes SHALL ofrecer una tercera sección llamada "Datos", junto a "Grupos" y "Servicios". Al seleccionarla, SHALL mostrar la información de la base de datos y el panel de contraseña, y SHALL ocultar el formulario y la lista de catálogo.

#### Scenario: Abrir la sección
- **WHEN** el usuario pulsa "Datos" en el selector de Ajustes
- **THEN** se muestran la tarjeta de información y el panel de contraseña
- **AND** no se muestran el formulario ni la lista de grupos o servicios

#### Scenario: Volver al catálogo
- **WHEN** el usuario está en "Datos" y pulsa "Grupos"
- **THEN** se muestran de nuevo el formulario y la lista de grupos

### Requirement: Información de la base de datos
La sección SHALL mostrar datos reales de la base de datos local: el nombre del archivo, su tamaño legible (KB o MB), la cantidad de grupos, de servicios y de movimientos, y la versión del esquema. Los datos SHALL leerse al abrir la sección.

#### Scenario: Datos existentes
- **WHEN** hay 3 grupos, 5 servicios y 24 movimientos guardados y el usuario abre la sección
- **THEN** la tarjeta muestra 3 grupos, 5 servicios y 24 movimientos
- **AND** muestra un tamaño mayor que cero

#### Scenario: Cambios hechos en otras secciones
- **WHEN** el usuario crea un grupo en "Grupos" y luego abre "Datos"
- **THEN** el contador de grupos incluye el nuevo grupo

#### Scenario: Lectura fallida
- **WHEN** no se puede leer la información de la base de datos
- **THEN** la sección muestra un mensaje de error en lugar de los contadores

### Requirement: Contraseña simulada
El panel de contraseña SHALL permitir agregar, modificar y quitar una contraseña. El estado SHALL conservarse solo mientras la app esté abierta, SHALL NOT escribirse en la base de datos y SHALL NOT cifrarla. Sin contraseña, el panel SHALL ofrecer solo "Agregar". Con contraseña, SHALL ofrecer "Modificar" y "Quitar". Agregar y modificar SHALL exigir una contraseña nueva de al menos 6 caracteres; modificar y quitar SHALL exigir la contraseña actual (sin verificarla, al ser simulada).

#### Scenario: Agregar una contraseña
- **WHEN** no hay contraseña y el usuario completa y confirma el formulario de agregar
- **THEN** el panel pasa a estado activo y ofrece "Modificar" y "Quitar"

#### Scenario: Quitar la contraseña
- **WHEN** hay contraseña y el usuario confirma "Quitar"
- **THEN** el panel pasa a estado sin contraseña y ofrece "Agregar"

#### Scenario: Contraseña demasiado corta
- **WHEN** el usuario confirma el formulario con una contraseña nueva de menos de 6 caracteres
- **THEN** se muestra un mensaje de validación y el estado no cambia

#### Scenario: Falta la contraseña actual
- **WHEN** el usuario confirma modificar o quitar con la contraseña actual vacía
- **THEN** se muestra un mensaje de validación y el estado no cambia

#### Scenario: Reinicio de la app
- **WHEN** la app se reinicia después de agregar una contraseña
- **THEN** el panel vuelve al estado sin contraseña

### Requirement: Estado de protección honesto
El indicador de la tarjeta SHALL reflejar el estado de la contraseña simulada con "Protegida" o "Sin contraseña". La interfaz SHALL NOT mencionar un algoritmo de cifrado, ya que la base de datos no está cifrada.

#### Scenario: Indicador según el estado
- **WHEN** el usuario agrega una contraseña
- **THEN** el indicador cambia de "Sin contraseña" a "Protegida"

### Requirement: Eliminación simulada de la base de datos
La sección SHALL ofrecer, en una tarjeta de peligro, "Eliminar archivo SQLite". La acción SHALL pedir confirmación en un bottom-sheet. Confirmarla SHALL cerrar el sheet sin borrar ni modificar ningún dato.

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar archivo SQLite" y luego "Sí, eliminar"
- **THEN** el sheet se cierra
- **AND** los grupos, servicios y movimientos siguen intactos

#### Scenario: Conservar los datos
- **WHEN** el usuario pulsa "Eliminar archivo SQLite" y luego "No, conservar"
- **THEN** el sheet se cierra y no ocurre ningún otro cambio
