# Proposal

## Why

El usuario tiene créditos a su nombre (libre inversión, vehículo, préstamo personal) y hoy la app no ofrece dónde verlos ni cuánto debe en total. Ya existe el template `resources/loans.html` con el diseño. Se construye en dos etapas: primero la interfaz con datos fijos, para validar el diseño con sus tres estados de pago, y después la lógica y la persistencia. Este change es la etapa 1.

## What Changes

- Nueva pestaña **Préstamos** (ícono `account_balance`) en el menú inferior, entre Inicio y Ajustes, con la ruta `/prestamos`.
- Nueva vista de préstamos según `resources/loans.html`: tarjeta de resumen (saldo total pendiente, cuota mensual total, número de entidades) y lista de préstamos.
- Encabezado de la vista con **título "Mis Préstamos" al centro, perfil a la izquierda y notificaciones a la derecha**, igual que el del dashboard. Se descartan el botón de volver del template y el botón `+` del encabezado.
- Cada préstamo muestra banco, **label opcional**, valor pendiente, cuota mensual y una **insignia de estado**: `Al día`, `Pendiente` o `En mora`.
- Bottom sheet **"Nuevo Préstamo"** con los campos banco, label (opcional, debajo del banco), valor pendiente y cuota mensual.
- En esta etapa los datos son fijos y en memoria: hay un préstamo en cada estado para validar el diseño. El sheet se abre, se llena y se cierra, pero **no guarda** nada.
- Fuera de alcance: persistencia, entidad de dominio, registro de pagos, cálculo real del estado, editar y eliminar, y la pestaña Servicios y el botón Registrar del template.

## Capabilities

### New Capabilities
- `loans-view`: la vista de préstamos, con su acceso desde el menú inferior, su encabezado, el resumen, la lista con insignias de estado y el formulario de nuevo préstamo (campos y validación visual).

### Modified Capabilities
<!-- Ninguna: no cambian requisitos de capabilities existentes. -->

## Impact

- `src/app/core/constants/nav-items.ts`: nueva entrada `Préstamos`.
- `src/app/app.routes.ts`: nueva ruta hija `prestamos`.
- `src/app/ui/loans/` (nuevo): `view/loans-page`, `viewmodel/` con datos fijos.
- `src/app/shared/`: nuevo organismo `page-header`, y organismos o moléculas para el resumen, la tarjeta de préstamo, la insignia de estado y el formulario.
- Sin cambios en `core/` de dominio, repositorios ni migraciones; eso llega en la etapa 2.
- Sin dependencias nuevas.
