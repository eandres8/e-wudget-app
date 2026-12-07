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
Cuando la base se reinicia mientras la app está abierta, la app SHALL dejar las pestañas y mostrar el paso 1 de la configuración inicial, con las opciones predefinidas y sin rastro de lo que el usuario había elegido o creado antes.

#### Scenario: Reinicio desde Ajustes
- **WHEN** el usuario confirma el borrado de la base en Ajustes y termina bien
- **THEN** se muestra el paso 1 de la configuración inicial
- **AND** solo aparecen los grupos predefinidos, sin los grupos propios creados antes del borrado

### Requirement: Dos pasos, grupos y servicios
La configuración inicial SHALL tener dos pasos con un indicador de progreso "Paso N de 2". El paso 1 SHALL listar grupos y el paso 2 servicios mensuales, con opciones predefinidas que se pueden marcar o desmarcar. El paso 2 SHALL ofrecer volver al paso 1 sin perder lo marcado.

#### Scenario: Avanzar a servicios
- **WHEN** el usuario tiene al menos un grupo marcado y pulsa "Continuar a Servicios"
- **THEN** se muestra el paso 2 con los servicios
- **AND** el indicador muestra "Paso 2 de 2"

#### Scenario: Volver a grupos
- **WHEN** el usuario está en el paso 2 y pulsa "Volver a Grupos"
- **THEN** se muestra el paso 1 con los mismos grupos marcados

### Requirement: Al menos un grupo
La configuración inicial SHALL impedir que se pase del paso 1 sin ningún grupo marcado, y SHALL mostrar un mensaje de validación.

#### Scenario: Ningún grupo marcado
- **WHEN** el usuario desmarca todos los grupos y pulsa "Continuar a Servicios"
- **THEN** se muestra "Elige al menos un grupo"
- **AND** sigue en el paso 1

### Requirement: Agregar grupos y servicios propios
Cada paso SHALL ofrecer un campo para agregar un elemento propio por nombre. El elemento agregado SHALL aparecer marcado. Si el nombre coincide con uno existente, sin distinguir mayúsculas, SHALL marcarse el existente en lugar de duplicarlo. Un nombre vacío SHALL ignorarse.

#### Scenario: Agregar un grupo nuevo
- **WHEN** el usuario escribe "Finca" en "¿Otro grupo?" y pulsa "Agregar"
- **THEN** "Finca" aparece en la lista de grupos, marcado

#### Scenario: Nombre repetido
- **WHEN** el usuario agrega "mi casa" y ya existe "Mi Casa"
- **THEN** no se crea un elemento nuevo y "Mi Casa" queda marcado

### Requirement: Completar la configuración
En el paso 2, "Comenzar a Usar FinanzApp" SHALL guardar los grupos y servicios marcados y registrar la configuración como completada, todo de forma atómica. Después SHALL mostrar las pestañas empezando por Inicio. Si el guardado falla, SHALL mostrar un error y seguir en el paso 2.

#### Scenario: Guardado correcto
- **WHEN** el usuario pulsa "Comenzar a Usar FinanzApp" con grupos y servicios marcados
- **THEN** se muestran las pestañas en Inicio
- **AND** Ajustes lista exactamente los grupos y servicios que se marcaron

#### Scenario: Guardado fallido
- **WHEN** guardar la configuración falla
- **THEN** se muestra "No se pudo guardar la configuración. Intenta de nuevo."
- **AND** sigue en el paso 2 sin registrar la configuración como completada

### Requirement: La configuración no se puede omitir
La configuración inicial SHALL NOT ofrecer una opción para omitirla o cerrarla. La única salida hacia las pestañas SHALL ser completarla.

#### Scenario: Sin opción de omitir
- **WHEN** se muestra cualquiera de los dos pasos
- **THEN** no hay ningún botón ni enlace "Omitir"
