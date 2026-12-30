# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Aviso de cargo de suscripción
El aviso de suscripción SHALL pertenecer a la categoría "Suscripciones", filtrarse bajo "Tarjetas" y anunciar un cobro previsto: nombre de la suscripción, valor, fecha del cobro y tarjeta. SHALL NOT afirmar que el cargo está confirmado.

#### Scenario: Contenido
- **WHEN** Netflix se cobra hoy por $44.900 a "Bancolombia Black •••• 4821"
- **THEN** el aviso dice que el cobro está previsto y muestra esos datos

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

## REMOVED Requirements

### Requirement: Contador de no leídas
**Reason**: Decía que expandir una notificación no la marca como leída, y ahora sí la marca.
**Migration**: Lo reemplaza "Contador y lectura de notificaciones".
