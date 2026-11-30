# Tasks

## 1. Verificación de navegación y deeplink

- [x] 1.1 Revisar en la documentación de Angular Native cómo se hace el push imperativo, el retroceso y la entrada de URLs; confirmar con una nota en `design.md` si `provideNativeRouter` resuelve `ewudgetapp://loan/<id>` o si hace falta suscribirse a `Linking` en `main.ts`. Verificación: la nota queda escrita y nombra la API de volver a usar.

## 2. Datos mock compartidos

- [x] 2.1 Crear `ui/loans/viewmodel/loans.mock.ts` con los tres préstamos (Bancolombia #13 con 4 pagos, Davivienda #18 con 3, Banco de Bogotá #8 con 2), con cuota pendiente y pagos ya formateados, y una función de búsqueda por `id`. Verificación: prueba de que cada `id` se encuentra, de que uno desconocido devuelve `undefined` y de que los tres estados de pago siguen representados.
- [x] 2.2 Hacer que `LoansViewModel` lea ese mock y eliminar `SAMPLE_LOANS`; actualizar sus pruebas. Verificación: `npm test` y `npm run typecheck` pasan con los totales de la lista sin cambios ($24.650.000 y $1.120.000).

## 3. Componentes compartidos

- [x] 3.1 Crear las moléculas `payment-item` y `pending-installment` con su documentación JSDoc y pruebas de render. Verificación: las pruebas buscan los textos de cuota, fecha, valor y el botón Pagar por rol.
- [x] 3.2 Crear el organismo `payment-history` con contador singular y plural y el estado "sin pagos". Verificación: pruebas de "4 cuotas", "1 cuota" y el mensaje vacío.
- [x] 3.3 Crear el organismo `loan-detail-card` con insignia de estado, label opcional y las acciones Editar y Eliminar. Verificación: pruebas con y sin label, y de que cada acción emite su evento.
- [x] 3.4 Crear el organismo `detail-header` (volver, título "Detalle del Préstamo", editar) con etiquetas de accesibilidad. Verificación: prueba de que ambos botones emiten su evento.
- [x] 3.5 Crear el organismo `payment-form` (resumen de la cuota, Confirmar pago, Cancelar). Verificación: prueba de render del resumen y de los dos eventos.
- [x] 3.6 Crear el organismo `confirm-dialog` sobre `<modal>` (título, mensaje, Cancelar y acción destructiva, cierre al pulsar fuera). Verificación: pruebas de visible, de ambas acciones y de que no renderiza contenido oculto.
- [x] 3.7 Agregar `submitLabel` a `loan-form` y envolver cada `loan-card` de `loan-list` en un `pressable` accesible con la salida `(open)`. Verificación: pruebas nuevas en `loan-form` y `loan-list`, y las existentes siguen pasando.

## 4. View models y pantalla de detalle

- [x] 4.1 Extender `LoanFormViewModel` con el modo edición (`edit(loan)`, eyebrow y título de edición, validación compartida). Verificación: pruebas de precarga, cancelación y error por campos vacíos.
- [x] 4.2 Crear `LoanDetailViewModel`: préstamo derivado del mock, cadenas formateadas, estado de los paneles de edición, pago y eliminar, y volver con respaldo a `prestamos`. Verificación: pruebas de que confirmar cada flujo no cambia los datos, de id desconocido y de los dos caminos de volver.
- [x] 4.3 Crear `LoanDetailPage` y su plantilla `.html` ensamblando header, tarjeta, cuota pendiente, historial, bottom sheets de edición y pago, `confirm-dialog` y estado "Préstamo no encontrado". Verificación: prueba de la página con `render` y `userEvent` que cubra abrir y cerrar cada panel, confirmar la eliminación e id desconocido.
- [x] 4.4 Registrar la ruta `loan/:id` fuera de `MainPage` en `app.routes.ts` y, si la tarea 1.1 lo pide, la entrada de deeplink en `main.ts`. Verificación: prueba de enrutado que abre la pantalla con el `id` como input; el menú inferior no aparece.

## 5. Integración con la lista

- [x] 5.1 Hacer que pulsar una tarjeta de la lista navegue a `['loan', id]` desde `LoansViewModel`; actualizar `loans.page.test.ts`. Verificación: prueba de que pulsar una tarjeta navega al detalle de ese `id`.
- [x] 5.2 Verificar de punta a punta lo que las pruebas no cubren: abrir la app en simulador, entrar al detalle desde la lista, probar el deeplink `ewudgetapp://loan/bancolombia` y uno inexistente, y recorrer pagar, editar y eliminar. Verificación: `npm test` y `npm run typecheck` pasan, y el recorrido en iOS y Android queda anotado.

## Workflow follow-up

- Archivar el cambio cuando se cumplan los requisitos de revisión del proyecto, para que `loan-detail` y el cambio a `loans-view` pasen a los specs principales.
