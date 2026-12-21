# credit-card-detail Specification

## Purpose

Define la pantalla de detalle de una tarjeta de crédito: cómo se abre, qué información muestra, cómo se deriva su saldo utilizado y cómo se edita o elimina la tarjeta.

## Requirements

### Requirement: Apertura por navegación push
La app SHALL abrir el detalle de una tarjeta al pulsar su fila en la lista de tarjetas. El detalle SHALL mostrarse sobre las pestañas, sin el menú inferior, y SHALL poder cerrarse con el botón de volver.

#### Scenario: Abrir desde la lista
- **WHEN** el usuario pulsa la fila de "Bancolombia Black" en la vista de tarjetas
- **THEN** la app muestra el detalle de esa tarjeta sin el menú inferior

#### Scenario: Volver a la lista
- **WHEN** el usuario pulsa volver en el detalle
- **THEN** la app muestra la vista de tarjetas con la pestaña "Tarjetas" activa

### Requirement: Encabezado del detalle
El detalle SHALL mostrar un encabezado con el botón de volver a la izquierda, el título "Detalle de Tarjeta" al centro y el botón de editar a la derecha.

#### Scenario: Elementos del encabezado
- **WHEN** el usuario abre el detalle de una tarjeta
- **THEN** ve el botón de volver, el título "Detalle de Tarjeta" y el botón de editar

### Requirement: Información de la tarjeta
El detalle SHALL mostrar una ficha con el nombre de la tarjeta, la franquicia con sus últimos 4 dígitos, los días de corte y de pago, el saldo utilizado y el cupo disponible, y las acciones "Editar" y "Eliminar". Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Datos de la ficha
- **WHEN** una tarjeta "Bancolombia Black", Visa terminada en 4821, con corte el 15, pago el 2, cupo $8.000.000 y saldo utilizado $2.450.000, se abre en el detalle
- **THEN** la ficha muestra "Bancolombia Black" y "Visa •••• 4821 · Corte 15 · Pago 02"
- **AND** muestra saldo utilizado $2.450.000 y cupo disponible $5.550.000

#### Scenario: Tarjeta sobregirada
- **WHEN** el saldo utilizado de la tarjeta supera su cupo
- **THEN** el cupo disponible muestra $0

### Requirement: Saldo utilizado derivado
El saldo utilizado SHALL ser el saldo manual de la tarjeta más lo que falta por pagar de sus compras en cuotas. El cupo disponible SHALL ser el cupo menos el saldo utilizado, sin bajar de $0. Las suscripciones SHALL NOT sumar al saldo utilizado. El saldo SHALL actualizarse cuando se registra, edita o elimina una compra, cuando se edita la tarjeta y cuando una cuota pasa a estar facturada.

#### Scenario: Saldo con compras
- **WHEN** una tarjeta con saldo manual $1.000.000 tiene compras que suman $2.280.000 pendientes
- **THEN** el saldo utilizado es $3.280.000

#### Scenario: Registrar una compra
- **WHEN** el usuario registra una compra de $1.200.000 en 12 cuotas en una tarjeta sin otras compras y con saldo manual $0
- **THEN** el saldo utilizado pasa a $1.200.000
- **AND** el cupo disponible baja en $1.200.000

#### Scenario: Eliminar una compra
- **WHEN** el usuario elimina una compra con $2.280.000 pendientes
- **THEN** el saldo utilizado baja en $2.280.000

#### Scenario: Suscripciones fuera del saldo
- **WHEN** la tarjeta tiene una suscripción activa de $44.900
- **THEN** el saldo utilizado no cambia

### Requirement: Flujo de edición de la tarjeta
El detalle SHALL ofrecer un panel inferior "Editar Tarjeta" desde el botón del encabezado y desde la acción "Editar" de la ficha. El panel SHALL mostrar, ya llenos y en este orden: nombre de la tarjeta, franquicia, últimos 4 dígitos, cupo total, saldo manual, día de corte y día de pago, con las mismas reglas de validación que el alta. Guardar SHALL actualizar la ficha y cerrar el panel.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Editar" en la ficha
- **THEN** se abre el panel "Editar Tarjeta" con los datos actuales de la tarjeta

#### Scenario: Guardar cambios
- **WHEN** el usuario cambia el cupo a $10.000.000 y pulsa "Guardar Cambios"
- **THEN** el panel se cierra
- **AND** la ficha muestra el cupo disponible recalculado con el nuevo cupo

#### Scenario: Dato inválido
- **WHEN** el usuario deja el nombre vacío o escribe $0 como cupo y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto con lo escrito

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la ficha no cambia

#### Scenario: Fallo al guardar
- **WHEN** los cambios no se pueden guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

### Requirement: Flujo de eliminación de la tarjeta
El detalle SHALL pedir confirmación antes de eliminar la tarjeta, mostrando su nombre, cuántas compras y cuántas suscripciones se borrarán con ella. Al confirmar, la app SHALL eliminar la tarjeta, sus compras y sus suscripciones, todo o nada, y volver a la vista de tarjetas.

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario pulsa "Eliminar" y confirma
- **THEN** la tarjeta, sus compras y sus suscripciones dejan de existir
- **AND** la app vuelve a la vista de tarjetas, que ya no la lista y recalcula sus totales

#### Scenario: Resumen en la confirmación
- **WHEN** el usuario pulsa "Eliminar" en una tarjeta con 3 compras y 2 suscripciones
- **THEN** la confirmación indica la tarjeta, "3 compras" y "2 suscripciones"

#### Scenario: Cancelar la eliminación
- **WHEN** el usuario pulsa "Cancelar" en la confirmación
- **THEN** la tarjeta y sus registros se conservan

#### Scenario: Fallo al eliminar
- **WHEN** la tarjeta no se puede eliminar
- **THEN** la confirmación muestra un mensaje de error
- **AND** la tarjeta, sus compras y sus suscripciones se conservan

### Requirement: Tarjeta inexistente o ilegible
Si la tarjeta no existe, el detalle SHALL mostrar "Tarjeta no encontrada" con una acción para volver a la lista. Si no se puede leer, SHALL mostrar "No se pudo cargar la tarjeta". Mientras se lee, SHALL mostrar un mensaje de carga.

#### Scenario: Tarjeta eliminada
- **WHEN** el usuario abre el detalle de una tarjeta que ya no existe
- **THEN** ve "Tarjeta no encontrada" y la acción para volver a la lista

#### Scenario: Lectura fallida
- **WHEN** la tarjeta no se puede leer
- **THEN** el detalle muestra "No se pudo cargar la tarjeta"
