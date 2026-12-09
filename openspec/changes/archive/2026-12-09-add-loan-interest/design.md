# Design

## Context

Ver `proposal.md` para la motivación y `specs/` para el comportamiento. Estado actual relevante:

- `Loan` es un agregado inmutable (`register`, `edit`, `pay`, `close`). `LoanService` convierte el texto del formulario en `LoanTerms`.
- La tabla `loan` la creó la migración 005. Ya pudo aplicarse en un dispositivo, así que no se edita.
- `Money` trabaja en pesos enteros; la fachada `Decimal` no ofrece potencias ni logaritmos.
- `bottom-sheet` ya desplaza su contenido: el formulario admite dos campos más.

## Goals / Non-Goals

**Goals:**
- Toda la matemática en un value object puro, probado sin UI ni base.
- Que nada de lo calculado se guarde: se deriva de desembolso, plazo, cuota y deuda.

**Non-Goals:**
- Reproducir al peso la tabla del banco.

## Decisions

### 1. Value object de amortización

`core/entities/loan-amortization.ts`, con `principal`, `term` e `installment` (P, n, C):

```
 tasa r     tal que  C = P·r / (1 − (1+r)^−n)     (r = 0 si C·n = P)
 anual      (1+r)^12 − 1
 cuotas     k = B/C                  si r = 0
            k = −ln(1 − r·B/C) / ln(1+r)
 interés    C·k − B
 reparto    i = B·r ;  abono = min(B, C − i)
 sin salida r·B ≥ C
```

- `r` no tiene forma cerrada: bisección en `[0, C/P]`. En `C/P` la cuota que resulta ya supera `C`, así que la solución siempre está dentro y no hace falta buscar el límite.
- Alternativa descartada: Newton. Converge antes pero puede salirse del intervalo.
- La tasa se calcula con `number`; los montos salen redondeados como `Money`. Ampliar la fachada `Decimal` no cambia el resultado visible.

### 2. Datos de origen en el agregado

- `LoanTerms` suma `origin?: { principal: Money; term: number }`: los dos juntos o ninguno, así no existe el estado a medias.
- `register` lo exige; `edit` lo exige solo si el préstamo ya lo tenía.
- `Loan.projection()` devuelve la proyección, o nada si está cerrado o no tiene `origin`.

### 3. Migración `006-loan-origin.ts`

```sql
ALTER TABLE loan ADD COLUMN principal INTEGER CHECK (principal > 0);
ALTER TABLE loan ADD COLUMN term INTEGER CHECK (term > 0);
```

Anulables porque los préstamos existentes no tienen el dato. Dos pruebas insertan en `loan` por posición y deben nombrar las columnas.

### 4. Presentación

- `loan-form`: "Valor desembolsado inicial" y "Plazo total en cuotas", antes de "Valor pendiente".
- Organismo nuevo `shared/organisms/loan-projection`, que recibe los textos ya formateados y reutiliza `stat-cell`. Dibuja también la invitación y el mensaje de cuota insuficiente.
- En el detalle va debajo de la cuota pendiente y antes del historial.
- El formato de porcentaje vive en `core/utils`, con el separador decimal que ya define `money.ts`.
- El mock da origen a "Bancolombia" ($20.000.000, 40) y "Davivienda" ($12.000.000, 48); "Banco de Bogotá" queda sin él para cubrir ese camino.

## Risks / Trade-offs

- [La cuota incluye seguros u otros cargos] → La tasa sale más alta que la real; la sección avisa que es un estimado.
- [Un abono con reducción de cuota cambia `C`, y la tasa se recalcula como si hubiera sido la cuota original] → Sale más baja que la real, y si `C·n < P` no se puede guardar. Aceptado en esta versión; guardar la cuota original lo resolvería.
- [Tasa variable] → Fuera de alcance; el valor refleja la cuota vigente.

## Migration Plan

La 006 solo agrega dos columnas anulables. No transforma datos y no tiene vuelta atrás de esquema.
