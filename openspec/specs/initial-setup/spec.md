# initial-setup Specification

## Purpose

Guía al usuario en la configuración de primer uso: elige los grupos y los servicios mensuales con los que empieza la app. Se muestra siempre que la base local no tenga una configuración completada, tanto en una instalación nueva como después de reiniciar la base.

## Requirements

### Requirement: Mostrar la configuración inicial cuando no está hecha
Al iniciar, la app SHALL mostrar la configuración inicial, y no las pestañas, siempre que la base local no registre una configuración completada. Si la configuración ya está completada, SHALL mostrar las pestañas directamente.

#### Scenario: Instalación nueva
- **WHEN** la app se abre por primera vez con una base vacía
- **THEN** se muestra el paso 1 de la configuración inicial
- **AND** no se muestra la barra de pestañas

#### Scenario: Configuración ya completada
- **WHEN** la app se abre y la configuración ya se completó antes
- **THEN** se muestran las pestañas, empezando por Inicio

#### Scenario: Falla al leer el estado
- **WHEN** no se puede leer si la configuración está completada
- **THEN** se muestra un mensaje de error con la opción "Reintentar"

### Requirement: Volver a la configuración inicial tras reiniciar la base
Cuando la base se reinicia mientras la app está abierta, la app SHALL dejar las pestañas y mostrar el paso 1 de la configuración inicial, con los campos de bienvenida vacíos, las opciones predefinidas en etiquetas y servicios y sin rastro de lo que el usuario había elegido o creado antes.

#### Scenario: Reinicio desde Ajustes
- **WHEN** el usuario confirma el borrado de la base en Ajustes y termina bien
- **THEN** se muestra el paso 1 de la configuración inicial con el nombre y el alias vacíos
- **AND** en el paso de etiquetas solo aparecen las etiquetas predefinidas, sin las etiquetas propias creadas antes del borrado

### Requirement: Tres pasos, bienvenida, etiquetas y servicios
La configuración inicial SHALL tener tres pasos con un indicador de progreso "Paso N de 3". El paso 1 SHALL ser la bienvenida, el paso 2 SHALL listar etiquetas y el paso 3 servicios mensuales, con opciones predefinidas que se pueden marcar o desmarcar. Cada paso salvo el primero SHALL ofrecer volver al paso anterior sin perder lo escrito o marcado.

#### Scenario: Avanzar a grupos
- **WHEN** el usuario completa la bienvenida y pulsa "Continuar a Etiquetas"
- **THEN** se muestra el paso 2 con las etiquetas
- **AND** el indicador muestra "Paso 2 de 3"

#### Scenario: Avanzar a servicios
- **WHEN** el usuario está en el paso 2 y pulsa "Continuar a Servicios"
- **THEN** se muestra el paso 3 con los servicios
- **AND** el indicador muestra "Paso 3 de 3"

#### Scenario: Volver a grupos
- **WHEN** el usuario está en el paso 3 y pulsa "Volver a Etiquetas"
- **THEN** se muestra el paso 2 con las mismas etiquetas marcadas

#### Scenario: Volver a la bienvenida
- **WHEN** el usuario está en el paso 2 y pulsa "Volver a Bienvenida"
- **THEN** se muestra el paso 1 con el nombre y el alias que había escrito

### Requirement: Paso de bienvenida
El paso 1 SHALL mostrar un mensaje de bienvenida a la app y dos campos con el mismo diseño de los demás pasos: el nombre o alias del usuario y el alias de la base de datos. Su botón principal SHALL ser "Continuar a Etiquetas" y SHALL NOT ofrecer volver.

#### Scenario: Primer paso
- **WHEN** se abre la configuración inicial
- **THEN** se muestra el mensaje de bienvenida con el nombre y el alias de la base vacíos
- **AND** el indicador muestra "Paso 1 de 3"
- **AND** no hay botón para volver

### Requirement: Nombre del usuario obligatorio
El nombre o alias del usuario SHALL ser obligatorio y de 50 caracteres como máximo. Sin espacios al inicio ni al final, un valor vacío SHALL impedir pasar al paso 2 y mostrar un mensaje de validación.

#### Scenario: Nombre vacío
- **WHEN** el usuario deja el nombre vacío o solo con espacios y pulsa "Continuar a Etiquetas"
- **THEN** se muestra un mensaje que pide escribir el nombre
- **AND** sigue en el paso 1

#### Scenario: Nombre demasiado largo
- **WHEN** el usuario escribe un nombre de más de 50 caracteres y pulsa "Continuar a Etiquetas"
- **THEN** se muestra un mensaje que indica el máximo de 50 caracteres
- **AND** sigue en el paso 1

### Requirement: Alias de la base de datos
El alias de la base SHALL ser obligatorio y de 50 caracteres como máximo, contados antes de reemplazar espacios y sin la extensión `.db`. SHALL aceptar solo letras A-Z sin tilde ni ñ, números y espacios. Sin espacios al inicio ni al final, cada tramo de espacios SHALL convertirse en un solo `-`. Un alias no válido SHALL impedir pasar al paso 2 con un mensaje de validación.

#### Scenario: Alias con espacios
- **WHEN** el usuario escribe "  Mi   Casa 2 " y pulsa "Continuar a Etiquetas"
- **THEN** el alias queda como "Mi-Casa-2"
- **AND** se muestra el paso 2

#### Scenario: Caracteres no permitidos
- **WHEN** el usuario escribe "Cuentas año", "Casa!" o "Mi-Casa" y pulsa "Continuar a Etiquetas"
- **THEN** se muestra un mensaje que indica que solo se permiten letras sin tilde ni ñ, números y espacios
- **AND** sigue en el paso 1

#### Scenario: Alias vacío o demasiado largo
- **WHEN** el alias está vacío, solo con espacios o tiene más de 50 caracteres y el usuario pulsa "Continuar a Etiquetas"
- **THEN** se muestra el mensaje de validación correspondiente
- **AND** sigue en el paso 1

### Requirement: Agregar etiquetas y servicios propios
Los pasos de etiquetas y de servicios SHALL ofrecer un campo para agregar un elemento propio por nombre. El elemento agregado SHALL aparecer marcado. Si el nombre coincide con uno existente, sin distinguir mayúsculas, SHALL marcarse el existente en lugar de duplicarlo. Un nombre vacío SHALL ignorarse. Un nombre reservado por una etiqueta del sistema SHALL NOT agregarse.

#### Scenario: Agregar un grupo nuevo
- **WHEN** el usuario escribe "Ahorro" en "¿Otra etiqueta?" y pulsa "Agregar"
- **THEN** "Ahorro" aparece en la lista de etiquetas, marcada

#### Scenario: Nombre repetido
- **WHEN** el usuario agrega "comida" y ya existe "Comida"
- **THEN** no se crea un elemento nuevo y "Comida" queda marcada

#### Scenario: Nombre reservado
- **WHEN** el usuario agrega "Préstamos" como etiqueta propia
- **THEN** la etiqueta no se agrega

### Requirement: Completar la configuración
En el último paso, "Comenzar a Usar FinanzApp" SHALL guardar el nombre del usuario, el alias de la base, las etiquetas y los servicios marcados y registrar la configuración como completada, todo de forma atómica. Después SHALL mostrar las pestañas empezando por Inicio. Si el guardado falla, SHALL mostrar un error y seguir en el paso 3.

#### Scenario: Guardado correcto
- **WHEN** el usuario pulsa "Comenzar a Usar FinanzApp" con etiquetas y servicios marcados
- **THEN** se muestran las pestañas en Inicio
- **AND** Ajustes lista exactamente las etiquetas y servicios que se marcaron, más las del sistema
- **AND** el nombre del usuario escrito queda disponible para saludarlo en Inicio

#### Scenario: Guardado sin etiquetas propias
- **WHEN** el usuario desmarca todas las etiquetas y completa la configuración
- **THEN** se muestran las pestañas en Inicio
- **AND** Ajustes lista solo las etiquetas del sistema

#### Scenario: Guardado fallido
- **WHEN** guardar la configuración falla
- **THEN** se muestra "No se pudo guardar la configuración. Intenta de nuevo."
- **AND** sigue en el paso 3 sin registrar la configuración como completada

### Requirement: La configuración no se puede omitir
La configuración inicial SHALL NOT ofrecer una opción para omitirla o cerrarla. La única salida hacia las pestañas SHALL ser completarla.

#### Scenario: Sin opción de omitir
- **WHEN** se muestra cualquiera de los tres pasos
- **THEN** no hay ningún botón ni enlace "Omitir"

### Requirement: Etiquetas predefinidas del paso de etiquetas
El paso 2 SHALL ofrecer, marcadas de inicio, las etiquetas de uso libre "Familia", "Comida" y "Casa". El usuario SHALL poder desmarcarlas todas sin que se bloquee el avance.

#### Scenario: Etiquetas iniciales
- **WHEN** se muestra el paso 2 por primera vez
- **THEN** "Familia", "Comida" y "Casa" aparecen marcadas

#### Scenario: Avanzar sin etiquetas
- **WHEN** el usuario desmarca todas las etiquetas y pulsa "Continuar a Servicios"
- **THEN** se muestra el paso 3

### Requirement: Etiquetas del sistema informativas en la configuración
El paso 2 SHALL mostrar, en una sección aparte, las etiquetas del sistema "Préstamos", "Tarjeta de Crédito" y "Cuota" con una nota que explique que no se pueden editar y que se asignan solas a movimientos reservados. SHALL NOT ofrecer marcarlas, desmarcarlas ni editarlas.

#### Scenario: Sección informativa
- **WHEN** se muestra el paso 2
- **THEN** se ven "Préstamos", "Tarjeta de Crédito" y "Cuota" en una sección del sistema con su nota
- **AND** no tienen casilla de selección ni acción de editar
