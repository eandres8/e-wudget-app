# Proposal

## Why

Al abrir la app en Expo Go por primera vez aparece con el tema dark y hay que recargar con `R` para ver el light. `app.json` ya declara `userInterfaceStyle: "light"`, pero Expo Go no lo aplica hasta recargar el manifiesto, así que el arranque en frío lee el esquema del sistema. La app debe arrancar siempre en light.

## What Changes

- Forzar el esquema light en código, en `src/main.ts`, antes de `mount()` y de `watchConditions()`, con `Appearance.setColorScheme('light')`.
- Mantener `userInterfaceStyle: "light"` en `app.json` para los builds nativos.
- Dejar intacto el bloque `.dark` de `src/theme.css`, para un futuro selector de tema.
- Añadir una prueba que fije el comportamiento por defecto.
- Sin selector de tema ni preferencia guardada: queda fuera de este change.

## Capabilities

### New Capabilities
- `app-appearance`: apariencia por defecto de la app; arranca en light sin depender del esquema del sistema ni del contenedor.

### Modified Capabilities
<!-- Ninguna: no hay una capability existente de apariencia. -->

## Impact

- Código: `src/main.ts`; posiblemente `src/app/app.test.ts` para la prueba.
- `app.json`: sin cambios.
- Sin dependencias nuevas: `Appearance` viene de `react-native`.
- Un teléfono con el sistema en dark ya no verá la app en dark, ni en Expo Go ni en un build nativo.
