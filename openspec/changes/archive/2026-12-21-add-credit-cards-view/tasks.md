# Tasks

Skills a usar al implementar: `domain-driven-design` (grupo 1) y `atomic-design-fundamentals` (grupo 4). Después de cada grupo, correr `npm test` y `npm run typecheck`, y borrar `node_modules/.vitest-cache` si se editó un `.html`.

## 1. Dominio: entidad y reglas del cupo

- [x] 1.1 Crear `core/entities/credit-card.ts` con `CreditCard.register(terms, id, at): Result<CreditCard>`, la franquicia (`visa | mastercard | amex`) y `available` (`max(0, cupo − usado)`). Validaciones de la spec: nombre, 4 dígitos como texto, cupo > 0, saldo ≥ 0, días 1–31. Verificar con `credit-card.test.ts`: caso válido, cada validación, ceros iniciales y sobregiro.
- [x] 1.2 Agregar el cálculo de totales (usado, cupo, disponible, porcentaje de uso redondeado y acotado a 0–100, 0 si el cupo es 0) sobre una lista de tarjetas. Verificar con el escenario de la spec: $4.290.000 usado, $13.710.000 disponible, $18.000.000 de cupo y 24 %, más los de sobregiro y lista vacía.

## 2. Persistencia: migración, modelo y repositorio

- [x] 2.1 Crear `database/migrations/007-credit-cards.ts` con la tabla `credit_card` (D3) y añadirla al final de `migrations/index.ts`. Verificar con una prueba en `migrations.test.ts` que una base en versión 6 sube a 7 sin perder préstamos ni movimientos, y que los `CHECK` rechazan datos inválidos.
- [x] 2.2 Crear `core/models/credit-card.model.ts` con el tipo almacenado y el mapeo a `CreditCard`. Verificar con una prueba de ida y vuelta que `last4 = "0042"` conserva sus ceros.
- [x] 2.3 Crear `core/repositories/credit-card/` con el contrato `CreditCardRepository` (`all`, `add`, `nextId`), `SqliteCreditCardRepository` y `MockCreditCardRepository`, todos respondiendo `Result`. Verificar con pruebas de cada implementación: orden de registro, ids distintos para tarjetas con los mismos datos y fallo de escritura como `Result` fallido.
- [x] 2.4 Crear `core/services/credit-card/credit-card.service.ts` con `cards()`, `register(draft)` (convierte el texto tecleado y devuelve mensajes en español), el signal `revision` y el mensaje "No se pudo guardar la tarjeta". Registrar repositorio y servicio en `core.providers.ts` (SQLite y mocks). Verificar con `credit-card.service.test.ts`: alta válida, borrador inválido, saldo vacío = $0 y `revision` sube solo en éxito.

## 3. Navegación: pestaña Tarjetas

- [x] 3.1 Añadir `{ path: '/tarjetas', label: 'Tarjetas', icon: 'credit_card' }` a `NAV_ITEMS` entre Préstamos y Ajustes, y la ruta hija `tarjetas` en `app.routes.ts` (con `loadComponent` a la página del grupo 5). Actualizar `bottom-nav.test.ts` (orden Inicio, Préstamos, Tarjetas, Ajustes; pestaña activa) y `app.routes.test.ts`. Verificar con ambas pruebas en verde.

## 4. Componentes compartidos

- [x] 4.1 Crear la molécula `shared/molecules/credit-card-item` (alias, franquicia •••• últimos 4, "Corte 15 · Pago 02", saldo y disponible; color del ícono derivado de la franquicia; sin chevron ni press). Verificar con su test: textos, ceros en el día de pago y que no expone rol de botón.
- [x] 4.2 Crear el organismo `credit-card-summary` (saldo total, "N tarjeta(s)", barra de uso, disponible y cupo). Verificar con su test: singular/plural, barra al 24 % y al 100 %, y vacía con cupo $0.
- [x] 4.3 Crear el organismo `credit-card-list` (cabecera "Mis tarjetas registradas" con "Nueva", filas, mensaje de lista vacía y botón punteado "Agregar tarjeta de crédito"). Reutilizar o generalizar `add-loan-banner` en vez de duplicarlo. Verificar con su test: ambos accesos emiten `add` y el vacío se muestra sin tarjetas.
- [x] 4.4 Crear el organismo `credit-card-form` con los campos en el orden de la spec, selector de franquicia (Visa por defecto), mensaje de error y acciones Guardar/Cancelar. Verificar con su test: orden de campos, franquicia inicial y emisión de `submitted` y `cancelled`.

## 5. Vista y view-models

- [x] 5.1 Crear `ui/credit-cards/viewmodel/credit-card-form.view-model.ts` (`open`, `close`, `submit`; conserva lo escrito si falla; no cierra mientras guarda) y `credit-cards.view-model.ts` (filas, totales formateados, estado `loading | ready | error`, relectura con `effect` sobre `revision` y `DatabaseGeneration`). Verificar con pruebas de ambos: totales de la spec, orden de registro, error de lectura, error de guardado con panel abierto y cierre al guardar.
- [x] 5.2 Crear `ui/credit-cards/view/credit-cards-page/` (`.ts`, `.html`, `.test.ts`) con `dashboard-template`, `page-header title="Mis Tarjetas"`, resumen, lista y `bottom-sheet` "Agregar Tarjeta" con el formulario. Sin selector superior, sin botón de volver ni "+" en el encabezado. Verificar con la prueba de página: encabezado, ausencia del selector, alta de una tarjeta que aparece en lista y resumen, estado vacío y mensaje de error de lectura.

## 6. Verificación integral

- [x] 6.1 Correr `npm test`, `npm run typecheck` y `openspec validate add-credit-cards-view --strict`, y verificar que los tres pasan sin errores.
- [ ] 6.2 Probar en simulador: abrir la pestaña Tarjetas, registrar dos tarjetas (una con saldo vacío), cerrar y reabrir la app y confirmar que se conservan, y revisar que las cuatro pestañas caben sin recortes en iPhone pequeño. Verificar con el recorrido completo contra los escenarios de `specs/credit-cards-view/spec.md`.

## Workflow follow-up

- Archivar el cambio cuando esté revisado e implementado, para que `credit-cards-view` pase a las specs principales y `loans-view` reciba el nuevo orden de pestañas.
- Cambio futuro: detalle de tarjeta (`resources/credit-card-detail.html`), que habilitará pulsar la fila y añadirá editar y eliminar.
