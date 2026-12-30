# local-notifications Specification

## Purpose

Define qué hechos de las finanzas del usuario generan avisos, cuándo se entregan y cómo se mantienen de acuerdo con los datos, usando solo el dispositivo y sin conexión a un servidor.

## Requirements

### Requirement: Avisos calculados sin servidor
La app SHALL generar los avisos a partir de los datos registrados en el dispositivo, sin conexión de red. SHALL NOT mostrar avisos de ejemplo.

#### Scenario: Sin conexión
- **WHEN** el dispositivo no tiene red y una tarjeta está por cortar
- **THEN** el aviso se genera igual

#### Scenario: Sin datos
- **WHEN** no hay tarjetas ni pagos de servicios registrados
- **THEN** no hay ningún aviso ni notificación programada

### Requirement: Aviso de corte de una tarjeta
La app SHALL avisar de cada fecha de corte de cada tarjeta el día anterior a las 9:00 am.

#### Scenario: Corte del día 15
- **WHEN** una tarjeta corta el 15 de enero
- **THEN** el aviso llega el 14 de enero a las 9:00 am

#### Scenario: Mes sin ese día
- **WHEN** una tarjeta corta el día 31 y el mes es febrero de 2027
- **THEN** el corte es el 28 de febrero y el aviso llega el 27

### Requirement: Aviso de cuotas de tarjeta por pagar
Por cada corte que facture cuotas, la app SHALL generar un único aviso por tarjeta con la suma de las cuotas facturadas en ese corte. SHALL recordarlo 3 días antes y el mismo día de la fecha de pago, a las 9:00 am. La fecha de pago SHALL ser el primer día de pago posterior al corte.

#### Scenario: Varias compras
- **WHEN** un corte del 15 de enero factura cuotas de $100.000 y $50.000, y la tarjeta se paga el día 25
- **THEN** hay un solo aviso por $150.000, recordado el 22 y el 25 de enero

#### Scenario: Sin cuotas en el corte
- **WHEN** todas las compras de la tarjeta ya están pagadas
- **THEN** no hay aviso de cuotas

#### Scenario: Última cuota con redondeo
- **WHEN** una compra de $100.000 en 3 cuotas factura la tercera
- **THEN** el aviso suma $33.334, y las tres cuotas avisadas suman $100.000

### Requirement: Aviso de servicio por pagar
La app SHALL avisar del próximo pago estimado de cada servicio 3 días antes y el mismo día, a las 9:00 am. Al registrar un nuevo pago, el aviso pendiente SHALL sustituirse por el del siguiente pago estimado.

#### Scenario: Próximo pago
- **WHEN** el último pago de "Luz / Energía" fue el 24 de noviembre
- **THEN** los recordatorios llegan el 21 y el 24 de diciembre

#### Scenario: Pago antes del vencimiento
- **WHEN** el usuario registra el pago de "Luz / Energía" el 22 de diciembre
- **THEN** el recordatorio del 24 de diciembre no llega y el aviso de diciembre desaparece de la lista
- **AND** quedan previstos los del 19 y el 22 de enero

#### Scenario: Sin pagos posteriores
- **WHEN** pasa la fecha estimada sin que se registre otro pago
- **THEN** no se generan más avisos de ese servicio hasta el siguiente pago

### Requirement: Aviso de cobro de una suscripción
La app SHALL avisar del cobro previsto de cada suscripción activa el día del cobro a las 9:00 am. Una suscripción suspendida o cancelada SHALL NOT generar avisos nuevos.

#### Scenario: Suscripción anual
- **WHEN** una suscripción anual se cobra el 10 de marzo
- **THEN** solo se avisa el 10 de marzo de cada año

#### Scenario: Suspender
- **WHEN** el usuario suspende una suscripción que se cobra mañana
- **THEN** la notificación de mañana no llega

### Requirement: Un aviso por hecho
Cada hecho (un corte, unas cuotas, un vencimiento o un cobro en un periodo) SHALL aparecer una sola vez en la lista, aunque tenga dos recordatorios del sistema. Entra en la lista con su primer recordatorio, y esa es su fecha.

#### Scenario: Segundo recordatorio
- **WHEN** llega el recordatorio del mismo día de unas cuotas ya avisadas 3 días antes
- **THEN** la lista conserva un solo aviso de esas cuotas, con su estado de lectura

#### Scenario: Abrir la app varias veces
- **WHEN** el usuario abre la app cinco veces el mismo día
- **THEN** no se duplica ningún aviso

### Requirement: Avisos al día con los datos
Al registrar, editar o borrar un dato que afecte un aviso, la app SHALL actualizar los avisos cuyo hecho sea de hoy o futuro, y retirar los que ya no correspondan. Un aviso actualizado SHALL conservar su estado de lectura.

#### Scenario: Cambiar el día de corte
- **WHEN** el usuario cambia el corte de una tarjeta del 15 al 20
- **THEN** la notificación del 14 no llega y queda programada la del 19

#### Scenario: Borrar una tarjeta
- **WHEN** el usuario borra una tarjeta con avisos futuros
- **THEN** ninguna de sus notificaciones pendientes llega

#### Scenario: Fallo de lectura
- **WHEN** los datos no se pueden leer al actualizar los avisos
- **THEN** la lista y las notificaciones programadas quedan como estaban

### Requirement: Los avisos pasados no cambian
Un aviso cuyo hecho ya pasó SHALL conservar lo que decía, aunque sus datos de origen cambien o se borren. La app SHALL eliminar los avisos cuyo hecho ocurrió hace más de 90 días.

#### Scenario: Suscripción que sube de precio
- **WHEN** se avisó un cobro de $44.900 la semana pasada y hoy el usuario cambia el valor a $49.900
- **THEN** el aviso de la semana pasada sigue diciendo $44.900

#### Scenario: Aviso antiguo
- **WHEN** el hecho de un aviso ocurrió hace 91 días
- **THEN** el aviso ya no aparece

### Requirement: Avisos ocurridos sin abrir la app
Al abrirse, la app SHALL añadir a la lista los avisos de los últimos 30 días que falten. SHALL NOT crear avisos de hechos anteriores al registro del dato que los origina.

#### Scenario: Una semana sin abrirla
- **WHEN** una tarjeta cortó hace 3 días y el usuario no abría la app desde hacía una semana
- **THEN** el aviso de ese corte aparece sin leer, con la fecha de su recordatorio

#### Scenario: Tarjeta recién registrada
- **WHEN** el usuario registra hoy una tarjeta que cortó hace 5 días
- **THEN** no aparece ningún aviso de ese corte

#### Scenario: Registro posterior al primer recordatorio
- **WHEN** el usuario registra hoy una tarjeta que corta mañana y ya son más de las 9:00 am
- **THEN** el aviso del corte aparece de inmediato en la lista, con el momento del registro

### Requirement: Entrega con la app cerrada
Con el permiso concedido, la app SHALL dejar programados en el sistema los recordatorios de los próximos 60 días, hasta 50 y empezando por los más cercanos, de modo que lleguen con la app cerrada. SHALL renovarlos al abrirse. La hora de entrega puede retrasarse según el sistema.

#### Scenario: App cerrada
- **WHEN** el usuario cierra la app y llega la hora de un recordatorio
- **THEN** el sistema muestra la notificación

#### Scenario: Más de 50 recordatorios
- **WHEN** corresponden 70 recordatorios en los próximos 60 días
- **THEN** quedan programados los 50 más cercanos

#### Scenario: App abierta
- **WHEN** llega un recordatorio con la app en primer plano
- **THEN** la notificación se muestra y la lista incluye el aviso

### Requirement: Contenido discreto de la notificación
La notificación del sistema SHALL nombrar la tarjeta, el servicio o la suscripción y la fecha del hecho. SHALL NOT incluir valores en dinero, que pueden haber cambiado y son visibles en la pantalla bloqueada.

#### Scenario: Cuotas por pagar
- **WHEN** llega el recordatorio de las cuotas de "Nu Mastercard"
- **THEN** nombra la tarjeta y la fecha de pago, sin el total

### Requirement: Abrir desde la notificación
Pulsar una notificación del sistema SHALL abrir la pantalla de notificaciones, tanto con la app abierta como cerrada. Pulsarla SHALL NOT marcar el aviso como leído.

#### Scenario: App cerrada
- **WHEN** el usuario pulsa una notificación con la app cerrada
- **THEN** la app se abre en la pantalla de notificaciones, y "Volver" lleva a Inicio

### Requirement: Momento de pedir el permiso
La app SHALL pedir el permiso de notificaciones después de registrar con éxito una tarjeta o el pago de un servicio, si el usuario aún no ha respondido. SHALL NOT pedirlo al abrirse ni durante la configuración inicial. Negarlo SHALL NOT impedir ninguna función de la app.

#### Scenario: Primera tarjeta
- **WHEN** el usuario registra su primera tarjeta y nunca respondió al permiso
- **THEN** la tarjeta queda guardada y el sistema pide el permiso

#### Scenario: Permiso negado
- **WHEN** el usuario niega el permiso
- **THEN** los avisos siguen apareciendo en la pantalla de notificaciones y no se le vuelve a preguntar al registrar

#### Scenario: Permiso concedido después
- **WHEN** el usuario concede el permiso en los ajustes del sistema y vuelve a la app
- **THEN** los recordatorios pendientes quedan programados

### Requirement: Explicación al crear un servicio
Al crear un servicio en Ajustes, la app SHALL mostrar "Registra su primer pago y te avisaremos el próximo mes". Editar un servicio SHALL NOT mostrar el mensaje. Crear un servicio SHALL NOT generar un aviso en la lista.

#### Scenario: Servicio nuevo
- **WHEN** el usuario crea "Telefonía" en Ajustes
- **THEN** ve el mensaje y la lista de notificaciones no cambia

### Requirement: Reiniciar la base borra los avisos
Eliminar la base de datos SHALL borrar todos los avisos y cancelar todas las notificaciones programadas.

#### Scenario: Después de eliminar
- **WHEN** el usuario elimina la base de datos con recordatorios programados
- **THEN** ninguno llega y la lista de notificaciones queda vacía
