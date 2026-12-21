# Proposal

## Why

La app lleva el control de movimientos y préstamos, pero no de las tarjetas de crédito: el usuario no puede ver cuánto cupo ha usado, cuánto le queda ni cuándo corta y paga cada tarjeta. El diseño ya existe (`resources/credit-cards.html`) y pide una vista de tarjetas. Ahí se llega con un selector "Servicios | Tarjetas" en la parte superior, pero "Servicios" no existe como vista en la app. Por eso el acceso pasa a ser una pestaña del menú inferior, igual que Préstamos.

## What Changes

- Nueva pestaña **Tarjetas** (ícono `credit_card`) en el menú inferior, entre "Préstamos" y "Ajustes". El menú pasa de 3 a 4 pestañas: Inicio, Préstamos, Tarjetas, Ajustes.
- Nueva vista **Mis Tarjetas** con:
  - encabezado igual al de las demás vistas con pestaña (perfil, título y notificaciones), sin botón de volver ni "+";
  - tarjeta de resumen con saldo utilizado total, barra de uso, cupo total y disponible;
  - lista de tarjetas, con alias, franquicia, últimos 4 dígitos, día de corte y de pago, saldo utilizado y cupo disponible;
  - estado vacío y mensaje de error de lectura;
  - accesos para agregar una tarjeta: "Nueva" en la cabecera de la lista y un botón punteado al final.
- Panel inferior **Nueva Tarjeta** para registrar una tarjeta, con validación y sin valores por defecto silenciosos.
- Persistencia de las tarjetas en SQLite mediante una migración nueva (`007`). Ninguna migración publicada se edita.
- **Fuera de alcance:** el detalle de la tarjeta (`resources/credit-card-detail.html`), editar o eliminar tarjetas, registrar compras y pagos, y la vista "Servicios". Las tarjetas de la lista no se pulsan todavía.
- El selector superior "Servicios | Tarjetas" del diseño **no se implementa**.

## Capabilities

### New Capabilities
- `credit-cards-view`: la vista de tarjetas de crédito. Cubre el acceso desde el menú inferior, el encabezado, el resumen consolidado, la lista, el formulario de alta con sus validaciones, el estado vacío y los errores de lectura.

### Modified Capabilities
- `loans-view`: el requisito "Acceso desde el menú inferior" fija hoy el orden Inicio, Préstamos, Ajustes. Con la pestaña nueva el orden pasa a Inicio, Préstamos, Tarjetas, Ajustes.

## Impact

- **Dominio (`src/app/core`):**
  - entidad `CreditCard` (agregado, con `Money`);
  - modelo `credit-card.model.ts`;
  - repositorio `credit-card/` (contrato, SQLite y mock);
  - `CreditCardService`;
  - registro en `core.providers.ts`.
- **Base de datos:** `database/migrations/007-credit-cards.ts` y su entrada en `migrations/index.ts`, con prueba de migración.
- **Navegación:**
  - `core/constants/nav-items.ts` y su prueba en `bottom-nav.test.ts`;
  - ruta `tarjetas` en `app.routes.ts`, con su prueba.
- **UI (`src/app/ui/credit-cards`):** view-model, view-model del formulario y página.
- **Componentes compartidos (`src/app/shared`):** organismos de resumen, lista y formulario, y la molécula de tarjeta, reutilizando átomos y moléculas existentes.
- **Specs:** nueva `credit-cards-view` y delta sobre `loans-view`.
- Sin dependencias nuevas.
