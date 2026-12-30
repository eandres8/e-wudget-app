# Tasks

Requiere `link-service-payments` implementado.

## 1. Dependencia y prueba de plataforma

- [x] 1.1 Instalar con `npx expo install expo-notifications` y añadir su plugin a `app.json`; verificar que `npm run typecheck` pasa y la app arranca en iOS y Android
- [x] 1.2 Con código temporal, programar una notificación a 2 minutos, cerrar la app y comprobar que llega en iOS y Android con Expo Go; si no llega, repetir con una compilación de desarrollo. Anotar el resultado en `design.md` y retirar el código

## 2. Dominio

- [x] 2.1 Añadir `addDays` y `atTime` a `calendar.ts`; verificar con test cambio de mes y de año
- [x] 2.2 Añadir el tipo `card-payment` a `AppNotification` (decisión 2; skill `domain-driven-design`); verificar con test la fábrica, sus rechazos y la categoría
- [x] 2.3 Crear en `core/entities/notification-plan/` las reglas de corte y de cuotas; verificar con reloj fijo sus escenarios, incluidos fin de mes, última cuota con redondeo y corte 30 con pago 31
- [x] 2.4 Crear las reglas de servicio y de suscripción; verificar sus escenarios, incluidos pago anticipado, suscripción anual y suspendida
- [x] 2.5 Crear `planNotifications` con la ventana y `since`; verificar los escenarios de "Avisos ocurridos sin abrir la app" y que dos llamadas iguales dan los mismos ids
- [x] 2.6 Crear `reconcileInbox` (decisión 3); verificar con test cada fila de su tabla

## 3. Persistencia

- [x] 3.1 Crear `database/migrations/010-notifications.ts` y añadirla a `migrations/index.ts`; verificar en `migrations.test.ts` que subir de la versión 9 conserva los datos
- [x] 3.2 Crear `core/models/notification.model.ts`; verificar con test ida y vuelta de los cuatro tipos y que una fila ilegible se omite
- [x] 3.3 Ampliar el contrato de `NotificationRepository` (aplicar cambios, marcar leída, vaciar), crear `SqliteNotificationRepository` y adaptar el mock; verificar con test que los cambios son atómicos y que la lectura se conserva al actualizar

## 4. Programación en el sistema

- [x] 4.1 Crear `core/services/notification-scheduler/` con contrato y Noop, y `reminder-text.ts`; verificar con test que ningún texto lleva valores en dinero
- [x] 4.2 Crear `ExpoNotificationScheduler` (decisión 4) y enlazarlo en `main.ts`; verificar con test, sobre un `Notifications.SOURCE` falso, el límite de 50, que solo se tocan los recordatorios que cambian, que sin permiso no se programa nada y que el canal se crea antes de pedir el permiso

## 5. Reconciliación

- [x] 5.1 Añadir `revision` a `CatalogService` y `LedgerService`; verificar con test que sube solo cuando la escritura funciona
- [x] 5.2 Crear `NotificationReconciler` (decisión 5); verificar con test la agrupación de disparos, que un fallo de lectura no escribe nada y que un fallo del programador no afecta la lista
- [x] 5.3 Iniciarlo desde `StartupViewModel` y enlazar `SqliteNotificationRepository` en `provideCore()`; verificar con test que no corre durante la configuración inicial y que eliminar la base vacía la lista y cancela lo programado

## 6. Presentación

- [x] 6.1 Añadir `markRead`, `revision` y `hasUnread` a `NotificationService`; verificar con test que cambian al leer y al reconciliar
- [x] 6.2 Hacer que `notification-item` empiece contraído y emita `read` (skill `atomic-design-fundamentals`), y propagarlo en `notification-list`; verificar con test que sigue expandido tras marcarse como leído
- [x] 6.3 Actualizar `NotificationsViewModel` y su página: aviso de cuotas, texto de cobro previsto, lectura y "Activar avisos"; verificar con test los escenarios de `notification-center`
- [x] 6.4 Conectar `hasUnread` a las campanas de Inicio, Préstamos y Tarjetas; verificar en el test de cada página el punto con y sin avisos sin leer
- [x] 6.5 Crear `NotificationTapViewModel` y proveerlo en `App`; verificar con test la pulsación con la app abierta y la que la inicia, atendida una sola vez
- [x] 6.6 Pedir el permiso tras registrar una tarjeta o el pago de un servicio; verificar con test que no se pide si falla el guardado ni en un egreso sin servicio
- [x] 6.7 Mostrar la explicación al crear un servicio en Ajustes; verificar con test que aparece al crear y no al editar

## 7. Verificación

- [x] 7.1 Borrar `node_modules/.vitest-cache`, ejecutar `npm test` y `npm run typecheck` sin errores
- [x] 7.2 En iOS y Android: conceder el permiso, cerrar la app, recibir un recordatorio adelantando el reloj, pulsarlo y llegar a la pantalla de notificaciones
- [x] 7.3 En iOS y Android: negar el permiso, comprobar que la lista funciona, activarlo desde "Activar avisos" y comprobar que se programan los recordatorios

## Workflow follow-up

- Archivar `add-notification-center` antes que este cambio: su spec debe existir en `openspec/specs/` para aplicar las modificaciones.
