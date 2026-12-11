# Design

## Context

`src/main.ts` monta la app con `mount()` y luego llama a `watchConditions(app.engine)`. Esa función lee `Appearance.getColorScheme()` y, si es `dark`, añade la clase `dark` a la raíz, con lo que `src/theme.css` cambia de la paleta `:root` a `.dark`. Hoy solo `userInterfaceStyle: "light"` en `app.json` empuja ese esquema a light, y Expo Go lo aplica únicamente tras recargar el manifiesto. Ver proposal.md - Why.

`StatusBar.set({ style: 'auto' })` en `src/app/app.ts` elige el estilo de iconos según el esquema actual.

## Goals / Non-Goals

**Goals:**
- El primer fotograma del arranque en frío ya usa la paleta clara, sin parpadeo.
- La solución no depende del contenedor (Expo Go o build nativo).

**Non-Goals:**
- Selector de tema o preferencia persistida.
- Quitar la paleta `.dark` ni `watchConditions`.

## Decisions

**1. `Appearance.setColorScheme('light')` en `main.ts`, antes de `AppRegistry.registerRunnable`.**
Se ejecuta a nivel de módulo, una sola vez. Así `currentConditions()` y `watchConditions()` leen `light` desde el principio y nunca se añade la clase `dark`.
- Alternativa: `ColorScheme.set('light')` de `@ng-native/device` dentro de `App`. Necesita el inyector, así que corre después del `mount` y el primer fotograma saldría en dark.
- Alternativa: dejar solo `app.json`. Es el comportamiento actual y falla en Expo Go.
- Alternativa: borrar `.dark` y `watchConditions`. Tira una paleta ya diseñada.

**2. Mantener `userInterfaceStyle: "light"` en `app.json`.**
Cubre los builds nativos y el chrome del sistema, como el teclado y las alertas, desde antes de que corra JS.

**3. Un futuro selector reutiliza `ColorScheme.set(scheme | null)`.**
`setColorScheme('light')` en `main.ts` es el valor por defecto. Un selector posterior lo sustituiría por la preferencia guardada, con `null` para seguir al sistema.

## Risks / Trade-offs

- [`Appearance.setColorScheme` puede no existir o no aplicarse a tiempo en alguna plataforma] → Verificar en iOS y Android con el sistema en dark y un arranque en frío; la API existe en las versiones actuales de React Native.
- [Iconos de la barra de estado incorrectos con `auto`] → Comprobar que salen oscuros; si no, fijar `style: 'dark'` mientras no haya selector.
- [El teléfono en modo oscuro verá la app siempre clara, sin opción de cambiarlo] → Es lo pedido; el selector queda como change futuro.
- [La prueba de Node no ejercita `Appearance` real] → La prueba usa un doble de `react-native`; la verificación en dispositivo es manual.
