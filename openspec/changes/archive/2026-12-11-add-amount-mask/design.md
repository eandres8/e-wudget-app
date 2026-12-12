# Design

## Context

`amount-field` (`shared/molecules`) envuelve un `text-field` con `[(value)]`, `keyboardType="numeric"` y un `$` superpuesto. Lo usan `movement-form`, `loan-form` (tres campos) y `payment-form`. Los view-models guardan el monto como `signal('')` con el texto tal cual, y `Money.of(string)` lo convierte; `Money.of('1.200.000')` fallaría, así que el valor del modelo debe seguir siendo solo dígitos. `Money.format()` ya agrupa miles con `.`, pero recibe un `Money`, no el texto a medio escribir.

`<text-input>` es controlado, como en React Native: cada tecla emite `(changeText)`, el estado decide qué texto queda, y si el texto del nativo difiere del `value` enlazado, el componente reenvía la corrección con `setTextAndSelection`. Esa corrección debe hacerse de forma síncrona en el handler. ngx-mask no sirve aquí porque depende del DOM (`nativeElement`, `selectionStart`, eventos `input`).

## Goals / Non-Goals

**Goals:**
- Mostrar el monto con punto de miles al escribir, aceptando solo dígitos, sin ceros a la izquierda y con tope de 12 dígitos.
- Mantener el valor del modelo como dígitos, para no tocar view-models, servicios ni `Money`.
- Formatters puros, probables en Node sin simulador.

**Non-Goals:**
- Centavos o decimales: `Money` redondea a pesos enteros.
- Máscaras para nombre de usuario o alias de la base: su validación sigue en el dominio y en la spec `initial-setup`.
- Otras monedas o separadores por idioma.
- Cambiar `text-field`, que sigue igual para los demás campos.

## Decisions

**Dos funciones puras en `core/utils/mask/`.** `stripToDigits(text)` devuelve solo los dígitos: corta el texto en la primera coma (el separador decimal es la coma, el punto es de miles), quita todo lo que no sea dígito, quita los ceros a la izquierda y recorta a 12 dígitos. `groupThousands(digits)` inserta `.` cada tres cifras desde la derecha. Van en `core/utils` junto a `decimal.ts` y `percentage.ts`, que ya son funciones de formato sin estado. Alternativa descartada: reutilizar `Money.format()`; añade `$` y signo, y exige construir un `Money` con texto incompleto.

**`amount-field` usa `<text-input>` directamente.** Conserva el modelo `value` (dígitos) y calcula `shown = computed(() => groupThousands(value()))`. La plantilla enlaza `[value]="shown()"` y `(changeText)="type($event)"`, donde `type` hace `value.set(stripToDigits(text))`. Mantiene las clases del `variant="amount"` de `text-field`, el `accessibilityLabel` y el `$` superpuesto. Alternativa descartada: añadir un input de máscara a `text-field`; ensancha un átomo que usan campos sin máscara.

**Se queda en solo dígitos al pegar.** Un valor pegado como `$ 1.200.000,50` pasa por la misma función: se corta en la coma y queda `1200000`. Un punto no se trata como decimal, porque en es-CO es separador de miles.

**Los tests ven el formato visible.** `props['text']` pasa a `'13.580.000'` y `'7.510.000'`. Los `userEvent.type` con dígitos sin formato siguen funcionando porque lo tecleado se normaliza igual.

## Risks / Trade-offs

- [El cursor salta al final al editar a mitad del número, porque reformatear reenvía el texto con `setTextAndSelection`] → No se puede comprobar en Node. Se verifica en iOS y Android; si salta, se controla con `[selection]` y `(selectionChange)`, calculando la posición por dígitos a la izquierda del cursor. Esa corrección es una tarea condicional.
- [Teclear rápido en un campo controlado puede perder caracteres] → La documentación indica que el contador del protocolo de escritura lo evita mientras el handler sea síncrono; `type` lo es. Se confirma en el simulador.
- [Pegar un valor con punto decimal, como `1200.50`, da `120050`] → Se acepta: el teclado `numeric` y la convención es-CO usan la coma, y el campo no admite centavos.
- [El tope de 12 dígitos corta valores pegados más largos sin avisar] → Es el comportamiento especificado; 12 dígitos son cientos de miles de millones de pesos, muy por encima de un uso doméstico.
