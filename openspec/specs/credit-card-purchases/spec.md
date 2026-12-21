# credit-card-purchases Specification

## Purpose

Define las compras en cuotas de una tarjeta de crédito: cómo se registran, editan y eliminan, y cómo se calculan solas la cuota en curso y lo que falta por pagar según el corte de la tarjeta.

## Requirements

### Requirement: Sección de compras y cuotas
El detalle SHALL mostrar una sección "Compras y Cuotas" con la cantidad de compras y el botón "Agregar". Cada compra SHALL mostrar su descripción, la fecha de compra, la cuota en curso sobre el total de cuotas, el valor total y el valor de la cuota por mes, con acciones para editarla y eliminarla. Las compras SHALL listarse en el orden en que se registraron. Sin compras, la sección SHALL mostrar un mensaje de que no hay compras.

#### Scenario: Datos de una compra
- **WHEN** una tarjeta con corte el 15 tiene la compra "MacBook Air M3" del 12 Jun 2026, de $4.560.000 en 12 cuotas, y hoy es el 20 Nov 2026
- **THEN** la fila muestra "MacBook Air M3", "12 Jun 2026 · Cuota 7 de 12" y total $4.560.000
- **AND** muestra $380.000 / mes

#### Scenario: Sin compras
- **WHEN** la tarjeta no tiene compras
- **THEN** la sección muestra el mensaje de que no hay compras y el botón "Agregar"

#### Scenario: Compra en una sola cuota
- **WHEN** una compra se registró en 1 cuota
- **THEN** su fila muestra "1 cuota (sin interés)" en lugar de la cuota en curso

#### Scenario: Lectura fallida
- **WHEN** las compras no se pueden leer
- **THEN** la sección muestra un mensaje de error y el resto del detalle se conserva

### Requirement: Registro de una compra
El detalle SHALL ofrecer un panel inferior "Nueva Compra" desde el botón "Agregar" de la sección. El panel SHALL tener, en este orden: comercio o descripción, cuotas y valor total. La fecha de la compra SHALL ser la de hoy. Guardar SHALL agregar la compra a la tarjeta y cerrar el panel.

#### Scenario: Guardar una compra
- **WHEN** el usuario escribe "Tiquetes Avianca", 6 cuotas y $1.140.000, y pulsa "Guardar Compra"
- **THEN** el panel se cierra
- **AND** la sección incluye la compra con la fecha de hoy y "Cuota 1 de 6"
- **AND** el valor de la cuota es $190.000 / mes

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra y la sección no cambia

#### Scenario: Fallo al guardar
- **WHEN** la compra no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

### Requirement: Validación de la compra
La descripción SHALL tener al menos un carácter tras quitar espacios. Las cuotas SHALL ser un entero desde 1. El valor total SHALL ser mayor que $0. Un dato faltante o inválido SHALL NOT sustituirse por un valor por defecto: el panel SHALL mostrar el error y seguir abierto con lo escrito.

#### Scenario: Campos vacíos
- **WHEN** el usuario guarda con la descripción, las cuotas o el valor vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta y sigue abierto

#### Scenario: Cuotas inválidas
- **WHEN** el usuario escribe 0 o 2,5 como cuotas y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Valor en cero
- **WHEN** el usuario escribe $0 como valor total y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

### Requirement: Cuotas facturadas calculadas
Cada cuota SHALL facturarse en un corte de la tarjeta: la primera en el primer corte en o después de la fecha de compra, y las demás una por mes en los cortes siguientes. Cuando el mes tiene menos días que el día de corte, el corte SHALL caer en el último día del mes. Las cuotas facturadas SHALL ser los cortes que ya pasaron o son hoy, hasta el total de cuotas. La cuota en curso SHALL ser la siguiente a las facturadas, sin pasar del total. Nada de esto SHALL requerir una acción del usuario.

#### Scenario: Compra antes del corte
- **WHEN** una tarjeta con corte el 15 tiene una compra del 12 Jun 2026 en 12 cuotas y hoy es el 20 Nov 2026
- **THEN** hay 6 cuotas facturadas (cortes del 15 Jun al 15 Nov)
- **AND** la cuota en curso es la 7

#### Scenario: Compra después del corte
- **WHEN** una tarjeta con corte el 15 tiene una compra del 16 Jun 2026 en 12 cuotas y hoy es el 20 Nov 2026
- **THEN** hay 5 cuotas facturadas (cortes del 15 Jul al 15 Nov)
- **AND** la cuota en curso es la 6

#### Scenario: Compra de hoy
- **WHEN** el usuario registra una compra hoy, antes del corte de este mes
- **THEN** la cuota en curso es la 1 y aún no hay cuotas facturadas

#### Scenario: Corte en un mes corto
- **WHEN** una tarjeta tiene corte el 31 y una compra se factura en febrero
- **THEN** esa cuota se factura el último día de febrero

#### Scenario: Día del corte
- **WHEN** hoy es el día de corte de la tarjeta
- **THEN** la cuota de ese corte cuenta como facturada

### Requirement: Saldo pendiente de la compra
El valor de la cuota SHALL ser el valor total entre las cuotas, redondeado al peso. Lo que falta por pagar de una compra SHALL ser su valor total menos las cuotas facturadas por el valor de la cuota, sin bajar de $0. Una compra con todas sus cuotas facturadas SHALL tener $0 pendientes y mostrarse como "Pagada". Solo lo pendiente SHALL sumar al saldo utilizado de la tarjeta.

#### Scenario: Pendiente de una compra
- **WHEN** una compra de $4.560.000 en 12 cuotas tiene 6 cuotas facturadas
- **THEN** su cuota es $380.000
- **AND** lo pendiente es $2.280.000

#### Scenario: Cuota con redondeo
- **WHEN** una compra de $100.000 en 3 cuotas tiene sus 3 cuotas facturadas
- **THEN** lo pendiente es $0 y no queda un remanente de $1

#### Scenario: Compra pagada
- **WHEN** todas las cuotas de una compra están facturadas
- **THEN** su fila muestra "Pagada"
- **AND** no suma al saldo utilizado
- **AND** sigue en la lista

#### Scenario: El saldo se actualiza con el tiempo
- **WHEN** pasa el día de corte y una cuota más queda facturada
- **THEN** al volver a abrir el detalle el saldo utilizado bajó en el valor de esa cuota

### Requirement: Edición de una compra
El detalle SHALL ofrecer editar una compra en el panel "Editar Compra", con la descripción, las cuotas y el valor total ya llenos y las mismas validaciones del registro. La fecha de compra SHALL conservarse. Tras guardar, la cuota en curso y lo pendiente SHALL recalcularse con los nuevos valores.

#### Scenario: Cambiar las cuotas
- **WHEN** el usuario edita una compra de $4.560.000 con 6 cuotas facturadas y cambia las cuotas de 12 a 24
- **THEN** la cuota pasa a $190.000 / mes
- **AND** lo pendiente es $3.420.000

#### Scenario: Conservar la fecha
- **WHEN** el usuario edita la descripción de una compra
- **THEN** su fecha de compra no cambia

#### Scenario: Dato inválido
- **WHEN** el usuario guarda la edición con el valor total en $0
- **THEN** el panel muestra un mensaje de error y sigue abierto

### Requirement: Eliminación de una compra
El detalle SHALL pedir confirmación antes de eliminar una compra. Al confirmar, la compra SHALL desaparecer de la lista y su saldo pendiente SHALL dejar de sumar al saldo utilizado de la tarjeta.

#### Scenario: Confirmar la eliminación
- **WHEN** el usuario elimina una compra con $2.280.000 pendientes y confirma
- **THEN** la compra desaparece de la sección
- **AND** el saldo utilizado baja en $2.280.000

#### Scenario: Cancelar la eliminación
- **WHEN** el usuario cancela la confirmación
- **THEN** la compra se conserva

### Requirement: Compras guardadas entre sesiones
Las compras SHALL conservarse al cerrar y volver a abrir la app. Cada compra SHALL tener identidad propia: dos compras con la misma descripción, valor y cuotas SHALL poder coexistir sin confundirse.

#### Scenario: Volver a abrir la app
- **WHEN** el usuario registra una compra, cierra la app y la abre de nuevo
- **THEN** el detalle de la tarjeta muestra la compra con los mismos datos

#### Scenario: Compras repetidas
- **WHEN** el usuario registra dos compras idénticas
- **THEN** la sección muestra dos filas y ambas suman al saldo
