# credit-cards-view Specification

## Purpose

Define la vista de tarjetas de crédito del usuario: cómo se accede a ella, qué resumen y lista muestra, cómo se calculan el cupo disponible y el porcentaje de uso, y qué campos y validaciones tiene el formulario de nueva tarjeta.

## Requirements

### Requirement: Acceso desde el menú inferior
El menú inferior SHALL ofrecer una pestaña "Tarjetas" con el ícono de tarjeta de crédito, ubicada entre "Préstamos" y "Ajustes". Al pulsarla, la app SHALL mostrar la vista de tarjetas y marcar esa pestaña como activa. La vista SHALL NOT ofrecer un selector superior para cambiar a otras vistas.

#### Scenario: Abrir la vista
- **WHEN** el usuario está en Inicio y pulsa la pestaña "Tarjetas"
- **THEN** la app muestra la vista de tarjetas
- **AND** la pestaña "Tarjetas" aparece como activa y "Inicio" deja de estarlo

#### Scenario: Sin selector superior
- **WHEN** el usuario abre la vista de tarjetas
- **THEN** no ve ningún selector "Servicios | Tarjetas" bajo el encabezado

### Requirement: Encabezado de la vista
La vista SHALL mostrar un encabezado con el título "Mis Tarjetas" al centro, el acceso al perfil a la izquierda y el acceso a las notificaciones a la derecha, con la misma apariencia que en el dashboard. El encabezado SHALL NOT incluir botón de volver ni botón para agregar tarjetas.

#### Scenario: Elementos del encabezado
- **WHEN** el usuario abre la vista de tarjetas
- **THEN** ve el ícono de perfil a la izquierda, el título "Mis Tarjetas" al centro y el ícono de notificaciones a la derecha

#### Scenario: Notificaciones pendientes
- **WHEN** hay notificaciones sin leer
- **THEN** el ícono de notificaciones muestra el mismo indicador que en el dashboard

### Requirement: Resumen consolidado
La vista SHALL mostrar una tarjeta de resumen con el saldo utilizado total, la cantidad de tarjetas, una barra de uso, el cupo disponible total y el cupo total. El saldo utilizado total SHALL ser la suma del saldo utilizado de cada tarjeta, que incluye lo pendiente de sus compras en cuotas. El cupo disponible total SHALL ser el cupo total menos el saldo utilizado total, y SHALL NOT bajar de $0. La barra SHALL llenarse según el porcentaje de uso, redondeado y acotado entre 0 % y 100 %, y SHALL estar vacía cuando el cupo total es $0. Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Totales de la lista
- **WHEN** hay tres tarjetas con saldos de $2.450.000, $1.180.000 y $660.000 y cupos de $8.000.000, $6.000.000 y $4.000.000, y ninguna tiene compras en cuotas
- **THEN** el resumen muestra un saldo utilizado total de $4.290.000
- **AND** muestra un disponible de $13.710.000 y un cupo de $18.000.000
- **AND** muestra "3 tarjetas" y la barra llena al 24 %

#### Scenario: Totales con compras en cuotas
- **WHEN** una tarjeta con saldo manual $1.000.000 y cupo $8.000.000 tiene $2.280.000 pendientes en compras, y es la única tarjeta
- **THEN** el resumen muestra un saldo utilizado total de $3.280.000
- **AND** muestra un disponible de $4.720.000 y un cupo de $8.000.000

#### Scenario: Singular
- **WHEN** hay una sola tarjeta
- **THEN** el resumen indica "1 tarjeta"

#### Scenario: Saldo por encima del cupo
- **WHEN** el saldo utilizado total supera el cupo total
- **THEN** el disponible total muestra $0
- **AND** la barra se muestra llena al 100 %

#### Scenario: Sin tarjetas
- **WHEN** el usuario no ha registrado tarjetas
- **THEN** el resumen muestra $0, "0 tarjetas", disponible $0, cupo $0 y la barra vacía

### Requirement: Lista de tarjetas
La vista SHALL listar una tarjeta por fila, en el orden en que se registraron. Cada fila SHALL mostrar el nombre de la tarjeta, la franquicia con sus últimos 4 dígitos, los días de corte y de pago, el saldo utilizado y el cupo disponible de esa tarjeta. El saldo utilizado de cada tarjeta SHALL incluir lo pendiente de sus compras en cuotas. El cupo disponible de cada tarjeta SHALL ser su cupo menos su saldo utilizado, sin bajar de $0. Cada fila SHALL ser pulsable, mostrar el indicador de navegación y abrir el detalle de su tarjeta.

#### Scenario: Datos de una tarjeta
- **WHEN** hay una tarjeta "Bancolombia Black", Visa terminada en 4821, con corte el 15, pago el 2, cupo $8.000.000 y saldo $2.450.000, sin compras en cuotas
- **THEN** su fila muestra "Bancolombia Black", "Visa •••• 4821" y "Corte 15 · Pago 02"
- **AND** muestra saldo utilizado $2.450.000 y cupo disponible $5.550.000

#### Scenario: Fila con compras en cuotas
- **WHEN** una tarjeta con saldo manual $1.000.000 y cupo $8.000.000 tiene $2.280.000 pendientes en compras
- **THEN** su fila muestra saldo utilizado $3.280.000 y cupo disponible $4.720.000

#### Scenario: Orden de registro
- **WHEN** el usuario registra una tarjeta nueva teniendo otras
- **THEN** la nueva aparece al final de la lista

#### Scenario: Tarjeta sobregirada
- **WHEN** una tarjeta tiene un saldo mayor que su cupo
- **THEN** su cupo disponible muestra $0

#### Scenario: Abrir el detalle desde la fila
- **WHEN** el usuario pulsa la fila de una tarjeta
- **THEN** la app abre el detalle de esa tarjeta

#### Scenario: Fila accesible
- **WHEN** un lector de pantalla recorre la lista
- **THEN** cada fila se anuncia como un botón con el nombre de la tarjeta

### Requirement: Formulario de nueva tarjeta
La vista SHALL ofrecer abrir un panel inferior "Agregar Tarjeta" desde el botón "Nueva" de la cabecera de la lista y desde el acceso punteado al final de ella. El panel SHALL tener, en este orden: nombre de la tarjeta, franquicia (Visa, Mastercard o American Express), últimos 4 dígitos, cupo total, saldo actual, día de corte y día de pago. La franquicia SHALL empezar en Visa.

#### Scenario: Abrir el panel
- **WHEN** el usuario pulsa "Nueva" en la cabecera de la lista
- **THEN** se abre el panel "Agregar Tarjeta" con los campos vacíos y la franquicia en Visa

#### Scenario: Abrir desde el acceso punteado
- **WHEN** el usuario pulsa "Agregar tarjeta de crédito" al final de la lista
- **THEN** se abre el mismo panel

#### Scenario: Cerrar sin guardar
- **WHEN** el usuario pulsa "Cancelar" o fuera del panel
- **THEN** el panel se cierra
- **AND** la lista y los totales no cambian

### Requirement: Guardar la tarjeta
Todos los campos del panel SHALL ser obligatorios salvo el saldo actual, que SHALL valer $0 si se deja vacío. Guardar SHALL agregar la tarjeta a la lista y cerrar el panel. Si falta un dato o la tarjeta no se puede guardar, el panel SHALL seguir abierto con un mensaje de error y conservar lo escrito.

#### Scenario: Guardar una tarjeta
- **WHEN** el usuario llena los campos obligatorios y pulsa "Guardar Tarjeta"
- **THEN** el panel se cierra
- **AND** la lista incluye la tarjeta y el resumen incluye sus montos

#### Scenario: Saldo vacío
- **WHEN** el usuario deja el saldo actual vacío y guarda
- **THEN** la tarjeta se guarda con saldo utilizado $0 y cupo disponible igual a su cupo

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario pulsa "Guardar Tarjeta" con el nombre, los últimos 4 dígitos, el cupo, el día de corte o el día de pago vacíos
- **THEN** el panel muestra un mensaje de error indicando qué falta
- **AND** el panel sigue abierto y lo escrito se conserva

#### Scenario: Fallo al guardar
- **WHEN** la tarjeta no se puede guardar
- **THEN** el panel sigue abierto con un mensaje de error y lo escrito se conserva

### Requirement: Validación de los datos de la tarjeta
El nombre SHALL tener al menos un carácter tras quitar espacios. Los últimos 4 dígitos SHALL ser exactamente cuatro dígitos numéricos. El cupo SHALL ser mayor que $0 y el saldo actual SHALL NOT ser negativo. Los días de corte y de pago SHALL ser enteros de 1 a 31. Un dato inválido SHALL NOT sustituirse por un valor por defecto: la app SHALL mostrar el error.

#### Scenario: Últimos dígitos inválidos
- **WHEN** el usuario escribe "12" o "12a4" como últimos 4 dígitos y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Cupo en cero
- **WHEN** el usuario escribe $0 como cupo y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Días fuera de rango
- **WHEN** el usuario escribe 32 como día de corte, o 0 como día de pago, y guarda
- **THEN** el panel muestra un mensaje de error y sigue abierto

#### Scenario: Ceros iniciales en los últimos dígitos
- **WHEN** el usuario escribe "0042" como últimos 4 dígitos y guarda
- **THEN** la tarjeta muestra "•••• 0042"

### Requirement: Tarjetas guardadas entre sesiones
Las tarjetas registradas SHALL conservarse al cerrar y volver a abrir la app. Cada tarjeta SHALL tener identidad propia: dos tarjetas con el mismo nombre, franquicia y últimos dígitos SHALL poder coexistir sin confundirse.

#### Scenario: Volver a abrir la app
- **WHEN** el usuario registra una tarjeta, cierra la app y la abre de nuevo
- **THEN** la vista de tarjetas muestra la tarjeta con los mismos datos

#### Scenario: Tarjetas repetidas
- **WHEN** el usuario registra dos tarjetas con los mismos datos
- **THEN** la lista muestra dos filas y los totales cuentan ambas

### Requirement: Lista vacía y errores de lectura
Sin tarjetas registradas, la vista SHALL mostrar un mensaje de que no hay tarjetas junto a los accesos para agregar una. Si las tarjetas no se pueden leer, SHALL mostrar un mensaje de error en lugar de la lista y del resumen.

#### Scenario: Primera vez
- **WHEN** el usuario abre la vista sin haber registrado tarjetas
- **THEN** ve el mensaje de lista vacía y el acceso para agregar

#### Scenario: Lectura fallida
- **WHEN** las tarjetas no se pueden leer
- **THEN** la vista muestra un mensaje de error
