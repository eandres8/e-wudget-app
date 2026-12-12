# Tasks

## 1. Formatters puros

- [x] 1.1 Crear `stripToDigits` en `core/utils/mask/` (corta en la primera coma, quita lo que no es dígito y los ceros a la izquierda, máx. 12 dígitos) y verificar con `mask.test.ts`: "12a$-3" da "123", "0012" da "12", "$ 1.200.000,50" da "1200000", "" da "", y 13 dígitos dan los primeros 12
- [x] 1.2 Crear `groupThousands` en el mismo archivo y verificar con casos de 0, 3, 4, 7 y 12 dígitos ("" da "", "1200" da "1.200", "13580000" da "13.580.000")

## 2. Campo de monto

- [x] 2.1 Reescribir `amount-field` con `<text-input>`, `[value]="shown()"` y `(changeText)`, conservando el estilo `amount`, la etiqueta accesible y el `$`; verificar con `amount-field.test.ts`: escribir 1200000 muestra "1.200.000" y emite 1200000, un valor inicial 13580000 muestra "13.580.000" y borrar un dígito da "120.000"
- [x] 2.2 Verificar en `amount-field.test.ts` que "12a$-3" muestra "123", que no se pasa de 12 dígitos y que un campo sin dígitos queda vacío

## 3. Tests de los formularios

- [x] 3.1 Actualizar `payment-form.test.ts` y `loan-detail.page.test.ts` para leer "13.580.000" y "7.510.000" en `props['text']`; verificar que `balanceChange` sigue recibiendo "135800001"
- [x] 3.2 Revisar `loan-form.test.ts`, `loans.page.test.ts`, `dashboard.page.test.ts` y `movement-form.test.ts` para confirmar que registrar un movimiento y guardar un préstamo siguen guardando los mismos pesos; verificar con `npm test` (borrando `node_modules/.vitest-cache` si se edita un `.html`)

## 4. Verificación final

- [x] 4.1 Verificar con `npm test` y `npm run typecheck` sin fallos
- [ ] 4.2 Verificar en iOS y Android: teclear rápido un monto largo sin perder dígitos y editar un dígito a mitad del número sin que el cursor salte al final
- [ ] 4.3 Solo si el cursor salta en 4.2: controlar la posición con `[selection]` y `(selectionChange)` según los dígitos a la izquierda del cursor, y repetir la verificación de 4.2
