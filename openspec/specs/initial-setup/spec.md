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
Cuando la base se reinicia mientras la app está abierta, la app SHALL dejar las pestañas y mostrar el paso 1 de la configuración inicial, con los campos de bienvenida vacíos, las opciones predefinidas en grupos y servicios y sin rastro de lo que el usuario había elegido o creado antes.

#### Scenario: Reinicio desde Ajustes
- **WHEN** el usuario confirma el borrado de la base en Ajustes y termina bien
- **THEN** se muestra el paso 1 de la configuración inicial con el nombre y el alias vacíos
- **AND** en el paso de grupos solo aparecen los grupos predefinidos, sin los grupos propios creados antes del borrado

### Requirement: Tres pasos, bienvenida, grupos y servicios
La configuración inicial SHALL tener tres pasos con un indicador de progreso "Paso N de 3". El paso 1 SHALL ser la bienvenida, el paso 2 SHALL listar grupos y el paso 3 servicios mensuales, con opciones predefinidas que se pueden marcar o desmarcar. Cada paso salvo el primero SHALL ofrecer volver al paso anterior sin perder lo escrito o marcado.

#### Scenario: Avanzar a grupos
- **WHEN** el usuario completa la bienvenida y pulsa "Continuar a Grupos"
- **THEN** se muestra el paso 2 con los grupos
- **AND** el indicador muestra "Paso 2 de 3"

#### Scenario: Avanzar a servicios
- **WHEN** el usuario tiene al menos un grupo marcado y pulsa "Continuar a Servicios"
- **THEN** se muestra el paso 3 con los servicios
- **AND** el indicador muestra "Paso 3 de 3"

#### Scenario: Volver a grupos
- **WHEN** el usuario está en el paso 3 y pulsa "Volver a Grupos"
- **THEN** se muestra el paso 2 con los mismos grupos marcados

#### Scenario: Volver a la bienvenida
- **WHEN** el usuario está en el paso 2 y pulsa "Volver a Bienvenida"
- **THEN** se muestra el paso 1 con el nombre y el alias que había escrito

### Requirement: Paso de bienvenida
El paso 1 SHALL mostrar un mensaje de bienvenida a la app y dos campos con el mismo diseño de los demás pasos: el nombre o alias del usuario y el alias de la base de datos. Su botón principal SHALL ser "Continuar a Grupos" y SHALL NOT ofrecer volver.

#### Scenario: Primer paso
- **WHEN** se abre la configuración inicial
- **THEN** se muestra el mensaje de bienvenida con el nombre y el alias de la base vacíos
- **AND** el indicador muestra "Paso 1 de 3"
- **AND** no hay botón para volver

### Requirement: Nombre del usuario obligatorio
El nombre o alias del usuario SHALL ser obligatorio y de 50 caracteres como máximo. Sin espacios al inicio ni al final, un valor vacío SHALL impedir pasar al paso 2 y mostrar un mensaje de validación.

#### Scenario: Nombre vacío
- **WHEN** el usuario deja el nombre vacío o solo con espacios y pulsa "Continuar a Grupos"
- **THEN** se muestra un mensaje que pide escribir el nombre
- **AND** sigue en el paso 1

#### Scenario: Nombre demasiado largo
- **WHEN** el usuario escribe un nombre de más de 50 caracteres y pulsa "Continuar a Grupos"
- **THEN** se muestra un mensaje que indica el máximo de 50 caracteres
- **AND** sigue en el paso 1

### Requirement: Alias de la base de datos
El alias de la base SHALL ser obligatorio y de 50 caracteres como máximo, contados antes de reemplazar espacios y sin la extensión `.db`. SHALL aceptar solo letras A-Z sin tilde ni ñ, números y espacios. Sin espacios al inicio ni al final, cada tramo de espacios SHALL convertirse en un solo `-`. Un alias no válido SHALL impedir pasar al paso 2 con un mensaje de validación.

#### Scenario: Alias con espacios
- **WHEN** el usuario escribe "  Mi   Casa 2 " y pulsa "Continuar a Grupos"
- **THEN** el alias queda como "Mi-Casa-2"
- **AND** se muestra el paso 2

#### Scenario: Caracteres no permitidos
- **WHEN** el usuario escribe "Cuentas año", "Casa!" o "Mi-Casa" y pulsa "Continuar a Grupos"
- **THEN** se muestra un mensaje que indica que solo se permiten letras sin tilde ni ñ, números y espacios
- **AND** sigue en el paso 1

#### Scenario: Alias vacío o demasiado largo
- **WHEN** el alias está vacío, solo con espacios o tiene más de 50 caracteres y el usuario pulsa "Continuar a Grupos"
- **THEN** se muestra el mensaje de validación correspondiente
- **AND** sigue en el paso 1

### Requirement: Al menos un grupo
La configuración inicial SHALL impedir que se pase del paso de grupos (paso 2) sin ningún grupo marcado, y SHALL mostrar un mensaje de validación.

#### Scenario: Ningún grupo marcado
- **WHEN** el usuario desmarca todos los grupos y pulsa "Continuar a Servicios"
- **THEN** se muestra "Elige al menos un grupo"
- **AND** sigue en el paso 2

### Requirement: Agregar grupos y servicios propios
Los pasos de grupos y de servicios SHALL ofrecer un campo para agregar un elemento propio por nombre. El elemento agregado SHALL aparecer marcado. Si el nombre coincide con uno existente, sin distinguir mayúsculas, SHALL marcarse el existente en lugar de duplicarlo. Un nombre vacío SHALL ignorarse.

#### Scenario: Agregar un grupo nuevo
- **WHEN** el usuario escribe "Finca" en "¿Otro grupo?" y pulsa "Agregar"
- **THEN** "Finca" aparece en la lista de grupos, marcado

#### Scenario: Nombre repetido
- **WHEN** el usuario agrega "mi casa" y ya existe "Mi Casa"
- **THEN** no se crea un elemento nuevo y "Mi Casa" queda marcado

### Requirement: Completar la configuración
En el último paso, "Comenzar a Usar FinanzApp" SHALL guardar el nombre del usuario, el alias de la base, los grupos y los servicios marcados y registrar la configuración como completada, todo de forma atómica. Después SHALL mostrar las pestañas empezando por Inicio. Si el guardado falla, SHALL mostrar un error y seguir en el paso 3.

#### Scenario: Guardado correcto
- **WHEN** el usuario pulsa "Comenzar a Usar FinanzApp" con grupos y servicios marcados
- **THEN** se muestran las pestañas en Inicio
- **AND** Ajustes lista exactamente los grupos y servicios que se marcaron
- **AND** el nombre del usuario escrito queda disponible para saludarlo en Inicio

#### Scenario: Guardado fallido
- **WHEN** guardar la configuración falla
- **THEN** se muestra "No se pudo guardar la configuración. Intenta de nuevo."
- **AND** sigue en el paso 3 sin registrar la configuración como completada

### Requirement: La configuración no se puede omitir
La configuración inicial SHALL NOT ofrecer una opción para omitirla o cerrarla. La única salida hacia las pestañas SHALL ser completarla.

#### Scenario: Sin opción de omitir
- **WHEN** se muestra cualquiera de los tres pasos
- **THEN** no hay ningún botón ni enlace "Omitir"
