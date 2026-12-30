# notification-center Specification

## Purpose

Define la pantalla de notificaciones: cómo se accede a ella, qué avisos sobre tarjetas, servicios y suscripciones muestra, y cómo se estima el pago de un servicio.

## Requirements

### Requirement: Acceso desde la campana
La campana de Inicio, Préstamos y Tarjetas SHALL abrir la pantalla de notificaciones, apilada sobre los tabs y sin barra inferior. La pantalla SHALL tener un botón "Volver" que regresa a la vista desde la que se abrió.

#### Scenario: Abrir desde cualquiera de las tres vistas
- **WHEN** el usuario pulsa la campana en Inicio, Préstamos o Tarjetas
- **THEN** ve la pantalla "Notificaciones" sin barra inferior

#### Scenario: Volver
- **WHEN** el usuario pulsa "Volver" en la pantalla de notificaciones
- **THEN** ve de nuevo la vista desde la que la abrió

### Requirement: Lista de notificaciones
La pantalla SHALL listar las notificaciones de la más reciente a la más antigua, cada una con ícono, categoría, momento, título y una marca si no está leída. El momento SHALL ser "Hoy, h:mm am/pm", "Ayer" o "Hace N d".

#### Scenario: Orden y momento
- **WHEN** hay avisos de hoy a las 8:00 am, de ayer y de hace 2 días
- **THEN** aparecen en ese orden con "Hoy, 8:00 am", "Ayer" y "Hace 2 d"

#### Scenario: Sin notificaciones
- **WHEN** no hay ninguna notificación
- **THEN** la pantalla muestra "Todo al día" y un mensaje de lista vacía

#### Scenario: Fallo de lectura
- **WHEN** las notificaciones no se pueden leer
- **THEN** la pantalla muestra "No se pudieron cargar tus notificaciones."

### Requirement: Aviso de fecha de corte
El aviso de fecha de corte SHALL pertenecer a la categoría "Tarjetas" y mostrar el nombre y los últimos 4 dígitos de la tarjeta, la fecha de corte, el saldo utilizado y la fecha límite de pago.

#### Scenario: Contenido
- **WHEN** el usuario mira expandido el aviso de corte de "Nu Mastercard •••• 0042" con saldo $1.180.000
- **THEN** ve la tarjeta, la fecha de corte, "$1.180.000" y la fecha límite de pago

### Requirement: Aviso de servicio por vencer
El aviso de servicio SHALL pertenecer a la categoría "Servicios" y mostrar el nombre del servicio, la fecha estimada de vencimiento y el valor estimado, identificado como aproximado.

#### Scenario: Contenido
- **WHEN** el aviso de "Luz / Energía" estima $178.400 para el 24 Dic
- **THEN** ve "Luz / Energía", "24 Dic" y "aprox. $178.400"

### Requirement: Aviso de cargo de suscripción
El aviso de suscripción SHALL pertenecer a la categoría "Suscripciones", filtrarse bajo "Tarjetas" y anunciar un cobro previsto: nombre de la suscripción, valor, fecha del cobro y tarjeta. SHALL NOT afirmar que el cargo está confirmado.

#### Scenario: Contenido
- **WHEN** Netflix se cobra hoy por $44.900 a "Bancolombia Black •••• 4821"
- **THEN** el aviso dice que el cobro está previsto y muestra esos datos

### Requirement: Estimación del pago de un servicio
El valor estimado SHALL ser el promedio, en pesos enteros, de los totales mensuales de los 3 meses más recientes con pagos. La fecha estimada SHALL ser la del último pago más un mes. Sin pagos anteriores SHALL NOT haber estimación ni aviso.

#### Scenario: Tres meses
- **WHEN** hubo pagos de $165.000 en septiembre, $180.000 en octubre y $190.200 el 24 de noviembre
- **THEN** la estimación es $178.400 para el 24 de diciembre

#### Scenario: Dos pagos en un mes
- **WHEN** en un único mes hubo pagos de $50.000 y $30.000
- **THEN** el valor estimado es $80.000

#### Scenario: Fin de mes
- **WHEN** el último pago fue el 31 de enero de 2027
- **THEN** la fecha estimada es el 28 de febrero de 2027

#### Scenario: Sin historial
- **WHEN** un servicio no tiene pagos anteriores
- **THEN** no aparece aviso de ese servicio

### Requirement: Filtros por categoría
La pantalla SHALL ofrecer los filtros "Todas", "Tarjetas" y "Servicios", con "Todas" elegido al abrir.

#### Scenario: Filtrar tarjetas
- **WHEN** el usuario pulsa "Tarjetas"
- **THEN** ve los avisos de corte y de suscripción, y no los de servicios

#### Scenario: Filtro sin resultados
- **WHEN** el filtro elegido no tiene notificaciones
- **THEN** la pantalla indica que no hay notificaciones en esa categoría

### Requirement: Expandir y contraer
Cada notificación SHALL poder expandirse para ver su detalle y contraerse a una línea de resumen. Al abrir la pantalla, todas SHALL estar contraídas.

#### Scenario: Alternar
- **WHEN** el usuario pulsa una notificación contraída
- **THEN** ve su detalle, y al pulsarla de nuevo vuelve al resumen

#### Scenario: Abrir la pantalla
- **WHEN** el usuario abre la pantalla con avisos sin leer
- **THEN** todos están contraídos y conservan su marca

### Requirement: Enlace a la tarjeta
Los avisos de corte, de cuotas y de suscripción expandidos SHALL ofrecer un enlace al detalle de su tarjeta ("Ver tarjeta" en los dos primeros y "Ver suscripción" en el último). La pantalla SHALL NOT ofrecer acciones para registrar pagos ni descartar avisos.

#### Scenario: Ver tarjeta
- **WHEN** el usuario pulsa "Ver tarjeta" en un aviso de corte o de cuotas
- **THEN** la app abre el detalle de esa tarjeta

#### Scenario: Aviso de servicio
- **WHEN** el usuario expande un aviso de servicio
- **THEN** no ve botones de acción

### Requirement: Aviso de cuotas por pagar
El aviso de cuotas SHALL pertenecer a la categoría "Tarjetas" y mostrar el nombre y los últimos 4 dígitos de la tarjeta, el total de las cuotas, cuántas compras incluye y la fecha de pago. SHALL NOT afirmar que el pago está pendiente ni hecho.

#### Scenario: Contenido
- **WHEN** el usuario expande el aviso de cuotas de "Nu Mastercard •••• 0042" por $150.000 de 2 compras, con pago el 25 Ene
- **THEN** ve la tarjeta, "$150.000", "2 compras" y "25 Ene"

### Requirement: Indicador de la campana
La campana de Inicio, Préstamos y Tarjetas SHALL mostrar su punto solo cuando hay avisos sin leer, y actualizarlo sin reiniciar la app.

#### Scenario: Leer el último
- **WHEN** el usuario lee el único aviso sin leer y vuelve a Inicio
- **THEN** la campana no muestra el punto

#### Scenario: Aviso nuevo
- **WHEN** aparece un aviso sin leer
- **THEN** la campana muestra el punto en las tres vistas

### Requirement: Activar los avisos del sistema
Sin el permiso de notificaciones, la pantalla SHALL mostrar un mensaje con la acción "Activar avisos". La acción SHALL pedir el permiso, o abrir los ajustes de la app en el sistema cuando este ya no permite preguntar.

#### Scenario: Aún se puede preguntar
- **WHEN** el usuario nunca respondió al permiso y pulsa "Activar avisos"
- **THEN** el sistema pide el permiso

#### Scenario: Permiso bloqueado
- **WHEN** el usuario negó el permiso y pulsa "Activar avisos"
- **THEN** se abren los ajustes de la app en el sistema

#### Scenario: Permiso concedido
- **WHEN** el permiso está concedido
- **THEN** la pantalla no muestra el mensaje

### Requirement: Contador y lectura de notificaciones
La pantalla SHALL mostrar bajo el título la cantidad de notificaciones no leídas, o "Todo al día" cuando no hay ninguna. Expandir una notificación SHALL marcarla como leída, y ese estado SHALL conservarse entre sesiones.

#### Scenario: Hay sin leer
- **WHEN** dos de tres notificaciones no están leídas
- **THEN** el subtítulo dice "2 sin leer"

#### Scenario: Expandir marca como leída
- **WHEN** hay dos sin leer y el usuario expande una
- **THEN** pierde su marca, sigue expandida y el subtítulo dice "1 sin leer"

#### Scenario: Reiniciar la app
- **WHEN** el usuario lee una notificación, cierra la app y la abre de nuevo
- **THEN** la notificación sigue leída
