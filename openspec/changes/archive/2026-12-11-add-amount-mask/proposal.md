# Proposal

## Why

Los campos de monto aceptan cualquier texto y lo muestran tal cual: "13580000" es difícil de leer y nada impide escribir letras o símbolos. El resto de la app ya muestra los pesos con punto de miles (`$13.580.000`), así que lo que se teclea y lo que se ve después no se parecen. La librería ngx-mask se descartó porque depende del DOM y no funciona en Angular Native.

## What Changes

- Los campos de monto muestran el valor con punto de miles mientras se escribe (`1.200.000`).
- Solo se aceptan dígitos: cualquier otro carácter, incluidos `,` y `.` escritos o pegados, se ignora. No hay centavos y todo lo que sigue a una coma o a un punto decimal pegado se descarta.
- Sin ceros a la izquierda y con un tope de 12 dígitos.
- El valor que guardan los formularios no cambia: sigue siendo solo dígitos (`1200000`), por lo que `Money.of` y los servicios no cambian.
- `amount-field` deja de usar `text-field` y pasa a `<text-input>` directamente, con el valor mostrado y `(changeText)`.
- Dos funciones puras nuevas, `stripToDigits` y `groupThousands`, en `core/utils/mask`.
- Los tests que leen el texto del campo pasan a ver el formato visible.

## Capabilities

### New Capabilities
- `amount-entry`: cómo se escribe un monto en pesos en los formularios: formato visible con punto de miles, solo dígitos, sin centavos y sin ceros a la izquierda.

### Modified Capabilities

## Impact

- `shared/molecules/amount-field` (cambia su plantilla y su test); lo usan `movement-form`, `loan-form` y `payment-form`.
- Nuevo `core/utils/mask/` con las dos funciones y su test.
- Tests de `payment-form`, `loan-detail.page`, `loan-form`, `loans.page` y `dashboard.page` que leen o teclean montos.
- Sin dependencias nuevas, sin migraciones ni cambios en el dominio.
- Queda una verificación manual: la posición del cursor al editar a mitad del número en iOS y Android.
