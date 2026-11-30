# Design

## Context

Ver `proposal.md` para la motivación y `specs/` para el comportamiento exigido.

Estado actual, observado en el código:

- `LoansPage` provee `LoansViewModel` y `LoanFormViewModel` en el propio componente. `LoansViewModel` lee `SAMPLE_LOANS`, una constante con `Money` y un `status` fijo, sin historial de pagos.
- `app.routes.ts` tiene una ruta raíz con `MainPage` (tabs) y `inicio`, `prestamos` y `ajustes` como hijas. No hay navegación imperativa en la app; `main.ts` ya importa `withComponentInputBinding` y `provideNativeRouter`.
- `app.json` ya define `scheme: "ewudgetapp"`.
- `loans-view` ya establece el criterio de esta etapa: los datos son fijos y guardar el formulario no cambia la lista.
- `bottom-sheet`, `loan-form`, `status-badge`, `icon-badge` e `icon-button` existen. `page-header` es perfil + título + notificaciones y el spec `loans-view` le prohíbe botón de volver, por lo que no sirve para el detalle. No existe un diálogo de confirmación.

## Nota de verificación (tarea 1.1)

Revisado en la documentación de Angular Native (`packages/router`, `packages/device/deep-links`) y en los tipos de `@ng-native/router`:

- **Deeplink:** `provideNativeRouter(routes)` ya conecta `DeepLinks` de `@ng-native/device` con `NativePlatformLocation`: la URL de lanzamiento es la primera entrada del historial y los enlaces posteriores se empujan con `NativeNavigation`. `ewudgetapp://loan/<id>` resuelve contra `loan/:id` sin tocar `main.ts`; el deeplink no requiere suscribirse a `Linking`. La tarea 4.4 no agrega entrada en `main.ts`.
- **Push imperativo:** `NativeNavigation.push(['/loan', id])` (de `@ng-native/router`). Se usa en `LoansViewModel`.
- **Volver:** `NativeNavigation.back()` hace pop de la pila y no hace nada en la raíz; no existe `canGoBack`. Para el respaldo se pregunta a `NativePlatformLocation.ɵurlAt(-1)` (exportada por `@ng-native/router`): `null` significa que el detalle es la primera entrada (deeplink) y se usa `NativeNavigation.reset('/prestamos')`; en otro caso `NativeNavigation.back()`.
- **Aviso de la documentación:** cualquier app puede abrir cualquier ruta por deeplink; `loan/:id` solo lee, así que no necesita guard. Un id desconocido muestra el estado vacío.

## Goals / Non-Goals

**Goals:**
- Detalle navegable por push y por deeplink, con los flujos de pagar, editar y eliminar completos en UI.
- Un único conjunto de datos mock del que lean lista y detalle.
- Reutilizar `bottom-sheet`, `loan-form` y los átomos existentes; agregar solo lo que falta.

**Non-Goals:**
- Lógica de dominio: entidades `Loan`, `Payment` o `Installment`, reglas de pago o edición, repositorios y servicios.
- Que pagar, editar o eliminar modifiquen los datos o se reflejen en la lista.
- Persistencia SQLite, migraciones o esquema.
- Alta real de préstamos.
- Derivar el estado de pago de fechas, o calcular fechas de cuotas.

## Decisions

### 1. Ruta `loan/:id` como hermana de los tabs
`app.routes.ts` agrega `{ path: 'loan/:id', loadComponent: LoanDetailPage }` al mismo nivel que la ruta de `MainPage`, no dentro de ella. Así el `native-stack-outlet` la empuja sobre los tabs y el menú inferior no aparece. El `id` llega como input gracias a `withComponentInputBinding()`, que ya está en `main.ts`.

Alternativas: hija de `MainPage` (el menú inferior seguiría visible, contradice el spec) o un modal (no es un push ni admite deeplink natural).

### 2. Deeplink con el esquema ya configurado
El enlace `ewudgetapp://loan/<id>` se resuelve contra la misma ruta. La suposición, a verificar en la primera tarea, es que `provideNativeRouter` toma la URL entrante de Expo (`Linking`); si no lo hace, se agrega la suscripción mínima en `main.ts`.

Al llegar por deeplink la pila solo tiene el detalle. El botón de volver SHALL ir atrás si hay historial y, si no, navegar a `prestamos` (lo exige el spec). Se encapsula en el view model del detalle.

### 3. Un solo conjunto de datos mock, sin dominio
Se crea `ui/loans/viewmodel/loans.mock.ts` (nombre tentativo) que reemplaza a `SAMPLE_LOANS` y exporta préstamos con tipos de datos simples, no entidades:

- `id`, `bank`, `label`, `pending: Money`, `installment: Money`, `status`.
- `nextInstallment` opcional: número y vencimiento ya formateado ("05 Dic 2026").
- `payments`: número, fecha ya formateada ("05 Nov 2026") y `Money`, del más reciente al más antiguo.

`Money` se reutiliza solo para formatear pesos; no se agregan reglas. Los tres préstamos conservan las cifras del template: Bancolombia con 4 pagos y cuota #13, Davivienda con 3 y cuota #18, Banco de Bogotá con 2 y cuota #8.

`LoansViewModel` y `LoanDetailViewModel` leen del mismo archivo; el detalle busca por `id`. Como no hay estado mutable, no hay servicio ni repositorio, y los datos "vuelven" solos al reabrir. El archivo se elimina cuando se modele el dominio.

Alternativa descartada: repositorio mock más servicio con signal, que reflejaba los cambios en la lista pero introducía la capa de dominio que se quiere posponer.

### 4. Los flujos de acción son solo UI
`LoanDetailViewModel` lleva el estado de los tres paneles (edición, pago y eliminar), cada uno con `visible` como signal:

- Pagar: el sheet muestra la cuota; Confirmar y Cancelar solo lo cierran.
- Editar: usa `LoanFormViewModel` con la validación existente; con campos válidos cierra el sheet sin escribir en ningún lado.
- Eliminar: confirmar cierra el diálogo y navega a la lista; no se quita nada.

Es el mismo criterio de `loans-view` ("Guardar con datos válidos"), y los specs lo dicen de forma explícita para que nadie lo tome por un defecto. Cuando exista el dominio, cada una de estas acciones pasa a delegar en un servicio.

### 5. Capa de presentación (MVVM)
- `LoanDetailPage` (`ui/loans/view/loan-detail-page/`) con `LoanDetailViewModel` provisto en el componente. Recibe `id` como input y deriva con `computed` el préstamo mock y las cadenas formateadas, igual que `LoansViewModel`.
- Si no hay préstamo con ese `id`, el `computed` produce `undefined` y la vista muestra el estado vacío.
- `LoansViewModel` pasa a leer el mock compartido. La navegación a `['loan', id]` se hace en `LoansViewModel` con `Router`; `LoanList` solo emite `(open)` con el id.

### 6. Componentes compartidos (skill `atomic-design-fundamentals`)
Todos con la estructura de `ng` (ts, html si el template pasa de 10 líneas, test) y selectores sin prefijo `app-`:

| Nivel | Componente | Notas |
|---|---|---|
| Molécula | `payment-item` | Fila de pago: ícono de check, cuota, fecha, valor, "Pagada". |
| Molécula | `pending-installment` | Cuota actual, vencimiento, valor y botón Pagar. |
| Organismo | `detail-header` | Volver, título, editar. Evita tocar `page-header` por la restricción de `loans-view`. |
| Organismo | `loan-detail-card` | Banco, label, estado, pendiente, cuota, Editar y Eliminar. Reutiliza `icon-badge` y `status-badge`. |
| Organismo | `payment-history` | Contador y lista de `payment-item`, con el estado "sin pagos". |
| Organismo | `payment-form` | Contenido del bottom sheet de pago: resumen de la cuota, Confirmar y Cancelar. |
| Organismo | `confirm-dialog` | Diálogo centrado sobre `<modal>` transparente, con fondo atenuado, título, mensaje, Cancelar y acción destructiva. Reutilizable. |
| Plantilla | `detail-template` | Pantalla con encabezado fijo y contenido desplazable, sin menú inferior. Se evalúa si basta `dashboard-template`. |

Los componentes reciben cadenas ya formateadas; no conocen el mock. Cambios en existentes: `loan-form` recibe `submitLabel` (por defecto "Guardar Préstamo") para mostrar "Guardar Cambios" al editar; `loan-list` envuelve cada `loan-card` en un `pressable` con `accessibilityRole="button"` y etiqueta con el banco.

### 7. Edición reutiliza `LoanFormViewModel`
`LoanFormViewModel` gana un modo de edición: `edit(loan)` precarga los cuatro campos y fija eyebrow "Actualizar información" y título "Editar Préstamo"; el modo de alta queda igual. La validación existente se comparte. El detalle provee su propia instancia. Alternativa descartada: un view model de edición aparte, que duplicaría la validación.

## Risks / Trade-offs

- [La UI no es del todo veraz: confirmar un pago no cambia nada] → Es deliberado y está escrito en los specs, en línea con `loans-view`. Cuando llegue el dominio, cada flujo delega en un servicio y cambia el spec.
- [El router nativo no resuelve el deeplink por sí solo] → La tarea 1 lo verifica antes de construir la UI; si falta, se agrega la suscripción a `Linking` en `main.ts` y se documenta.
- [Back sin historial tras un deeplink] → El view model decide entre volver y navegar a `prestamos`; test con ambos caminos.
- [El mock vive en `ui/` y no en `core`] → Es temporal y de una sola pieza, lo que facilita borrarlo; las reglas del proyecto reservan `core` para el dominio, que este change no toca.
- [`<modal>` para el diálogo en iOS y Android] → Ya lo usa `bottom-sheet`; se prueba en un simulador y se ajusta el comportamiento de botón atrás en Android.
- [`alert` y `confirm` del template no existen en nativo] → Se reemplazan por el bottom sheet de pago y por `confirm-dialog`; no se portan.
