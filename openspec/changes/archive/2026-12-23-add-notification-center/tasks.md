# Tasks

## 1. Dominio

- [x] 1.1 Crear `core/entities/service-payment-estimate.ts` (design, decisión 2; skill `domain-driven-design`) y verificar con su test los escenarios de "Estimación del pago de un servicio"
- [x] 1.2 Crear `core/entities/app-notification.ts` con las tres fábricas y `category` (decisión 1); verificar con su test los datos válidos, cada rechazo y la categoría de cada tipo
- [x] 1.3 Crear `core/repositories/notification/` (contrato y mock) y verificar con test que entrega un aviso de cada tipo, dos sin leer y $178.400 en el de servicio
- [x] 1.4 Crear `core/services/notification/notification.service.ts` y enlazarlo en `provideCore()` y `provideCoreMocks()`; verificar con test el orden y que un fallo del repositorio llega como `Result`

## 2. Componentes

- [x] 2.1 Añadir `subtitle` opcional a `detail-header` y verificar en su test que se muestra y que sin él nada cambia
- [x] 2.2 Crear `shared/molecules/notification-item` (skill `atomic-design-fundamentals`, `.html` aparte); verificar con test expandir, contraer, marca de no leída y que emite `open` solo si tiene enlace
- [x] 2.3 Crear `shared/organisms/notification-list` con filtros y estados vacíos; verificar con test la elección de filtro y los dos mensajes de vacío

## 3. Pantalla y navegación

- [x] 3.1 Crear `ui/notifications/viewmodel/notifications.view-model.ts` (textos, momento, contador, filtro, estados, navegación a la tarjeta); verificar con test y reloj fijo los escenarios de momento, contador, filtros y error
- [x] 3.2 Crear `ui/notifications/view/notifications-page/` y la ruta `notificaciones`; verificar con test de la página y en `app.routes.test.ts` que abre sin barra inferior y que "Ver tarjeta" abre el detalle
- [x] 3.3 Exponer `openNotifications()` en los view models de Inicio, Préstamos y Tarjetas y conectar `(notificationsPress)` en sus páginas; verificar en los tests de cada página que la campana navega a `/notificaciones`

## 4. Verificación

- [x] 4.1 Borrar `node_modules/.vitest-cache`, ejecutar `npm test` y `npm run typecheck` sin errores
- [x] 4.2 Revisar en el simulador la pantalla contra `resources/notification-center.html` y el recorrido campana, filtros, expandir, "Ver tarjeta" y "Volver"
