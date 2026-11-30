# Design

## Context

Ver `proposal.md` para el motivo. Estado actual relevante:

- El shell (`MainPage`) dibuja el `router-outlet` y `bottom-nav`; las pestañas salen de `NAV_ITEMS` (hoy Inicio y Ajustes) y la pestaña activa se deduce con `url.startsWith(item.path)`.
- `DashboardHeader` ya combina avatar (`icon-badge`) y campana (`icon-button` con punto), pero su composición es avatar+saludo a la izquierda y campana a la derecha, sin título.
- `DashboardTemplate` ya resuelve safe area y scroll, y se puede proyectar contenido en él.
- `BottomSheet` ya existe y es genérico. El patrón vigente de formulario es: un ViewModel con `visible`, `error` y señales por campo, y un organismo de formulario que solo enlaza con `[(...)]`.
- `Money.format()` ya produce `$24.650.000` con punto de miles, que es lo que pide el spec. El template HTML usaba coma y no se copia.
- `theme.css` ya define `success`, `danger` y `warning`.
- No hay entidad, repositorio ni migración de préstamos. La etapa 2 los agrega.

## Goals / Non-Goals

**Goals:**
- Una vista navegable y fiel a `resources/loans.html`, con los ajustes pedidos, que permita validar el diseño de los tres estados.
- Que la etapa 2 pueda reemplazar los datos fijos por el dominio sin reescribir la vista ni los componentes.

**Non-Goals:**
- Modelar `Loan`, pagos o el cálculo del estado. El diseño de dominio queda para la etapa 2, con el skill `domain-driven-design`.
- Decidir qué hace "registrar pago". La tarjeta no tiene ese botón en esta etapa.
- Guardar el formulario.

## Decisions

**1. Un organismo nuevo `page-header` en vez de ampliar `dashboard-header`.**
Recibe `title`, `hasNotifications` y emite `notificationsPress`; dibuja perfil a la izquierda, título al centro y campana a la derecha, con los dos lados del mismo ancho para que el título quede centrado. Reutiliza `icon-badge` e `icon-button`.
Alternativa descartada: agregar un input `title` opcional a `dashboard-header`. Evita un archivo, pero mezcla dos composiciones distintas en un solo componente y lo llena de condicionales. Un header por página con título también sirve a Ajustes más adelante.

**2. Reusar `dashboard-template` para el esqueleto.**
Aunque su nombre sea del dashboard, hace solo safe area y scroll. Renombrarlo a algo genérico es un cambio fuera de este alcance; se reusa tal cual y se anota como deuda.
Alternativa descartada: un `loans-template` idéntico. Duplica código sin ganar nada.

**3. Descomposición atómica de la vista.**

```
loans-page (ui/loans/view)
 +-- dashboard-template
      +-- page-header                      organismo  (nuevo)
      +-- loan-summary                     organismo  (nuevo)  -> stat-item x2
      +-- loan-list                        organismo  (nuevo)
      |     +-- loan-card                  molécula   (nuevo)
      |           +-- icon-badge (existe)
      |           +-- status-badge         átomo      (nuevo)
      +-- add-loan-banner                  molécula   (nuevo, el acceso rápido punteado)
 +-- bottom-sheet (existe)
      +-- loan-form                        organismo  (nuevo)
            +-- form-field, text-field, amount-field (existen)
```

- `status-badge` recibe `status: 'current' | 'pending' | 'overdue'` y resuelve texto y colores: Al día → `success`, Pendiente → `warning`, En mora → `danger`. Todos con fondo tintado al 10 % y texto en el color pleno, como los `icon-badge`. El color nunca es la única señal: el texto cambia siempre.
- `loan-card` recibe los valores ya formateados (strings) y no conoce `Money`, igual que `movement-item`. El label es un input opcional; si viene vacío no se dibuja la línea.
- El botón `+` del encabezado del template no existe. Quedan dos accesos: "Nuevo" en la cabecera de la lista y el banner punteado al final.

**4. ViewModel con datos fijos y la misma forma que tendrá en la etapa 2.**
`LoansViewModel` expone `rows` (computed), `summary` (computed), `headerNotifications` y un `LoanFormViewModel` con `visible`, `error`, `bank`, `label`, `pending`, `installment`, `open()`, `close()` y `submit()`.
- Los datos fijos son un arreglo constante de filas de presentación (`bank`, `label?`, `pending: Money`, `installment: Money`, `status`), con un préstamo en cada estado y los montos del template. Los totales se calculan sumando con `Money.plus`, no se escriben a mano, para que la etapa 2 solo cambie la fuente.
- `submit()` valida lo obligatorio, muestra el error si falta algo y, si todo está bien, cierra y limpia el panel sin agregar nada. Esa regla temporal está en el spec y se quita en la etapa 2.
- El tipo `LoanStatus` vive en `ui/loans` solo como tipo de presentación. En la etapa 2 el estado pasa a derivarse del dominio y este tipo se reemplaza por el del dominio.
- Alternativa descartada: crear ya la entidad `Loan` en `core/entities`. Obliga a decidir pagos y estado antes de validar el diseño, justo lo que se quiere aplazar.

**5. Navegación.**
Se agrega `{ path: '/prestamos', label: 'Préstamos', icon: 'account_balance' }` a `NAV_ITEMS` entre Inicio y Ajustes, y la ruta hija `prestamos` con `loadComponent`, como las otras. No hace falta tocar `MainPage`: la pestaña activa ya se deduce del prefijo.

**6. Formato de campos.**
Pendiente y cuota usan `amount-field` (texto con `$`), como el formulario de movimientos, no un `input type=number` como el template. El banco y el label usan `text-field` con `variant="background"`. El label lleva el texto de ayuda "Opcional" en su `form-field`.

## Risks / Trade-offs

- [El usuario toma la lista fija por datos reales] → El spec exige que guardar no agregue nada y que no persista; se anota en la entrega de la etapa 1 y el siguiente change la reemplaza. Si resulta confuso en pruebas, se puede mostrar una nota "Datos de ejemplo" en la vista.
- [`dashboard-template` mantiene un nombre ligado al dashboard] → Se acepta ahora; renombrar es un refactor aparte.
- [`warning` sobre fondo claro tiene poco contraste en texto pequeño] → `#d97706` sobre blanco da cerca de 3:1. Mitigación: el texto del badge va en `font-body-semibold` y el estado se distingue también por el texto. Si en la prueba visual no se lee bien, se oscurece el tono solo para el texto del badge.
- [Unir la etapa 1 con datos fijos puede dejar código desechable] → Se limita a un arreglo constante y a la parte de ViewModel que ya es la definitiva; los componentes visuales no cambian en la etapa 2.
