# Tasks

## 1. Forzar el tema claro

- [x] 1.1 En `src/main.ts`, importar `Appearance` de `react-native` y llamar a `Appearance.setColorScheme('light')` a nivel de módulo, antes de `AppRegistry.registerRunnable`, con un comentario que explique por qué va antes de `mount`.
- [x] 1.2 Dejar `userInterfaceStyle: "light"` en `app.json` sin cambios.

## 2. Pruebas

- [x] 2.1 Añadir una prueba que verifique que al cargar el arranque se llama a `Appearance.setColorScheme('light')` antes de montar, o, si `main.ts` no es importable en Node, extraer el fijado a una función pequeña y probarla.
- [x] 2.2 Mantener la prueba existente `theme tokens follow the dark class` en `src/app/app.test.ts`, que cubre que la paleta `.dark` sigue existiendo.
- [x] 2.3 Ejecutar `npm test` y `npm run typecheck`. Si se editó algún `.html`, borrar antes `node_modules/.vitest-cache`.

## 3. Verificación en dispositivo

- [x] 3.1 Con el sistema en modo oscuro, abrir la app en Expo Go con un arranque en frío y confirmar que sale en light sin pulsar `R` y sin parpadeo.
- [x] 3.2 Con la app abierta, cambiar el sistema a oscuro y confirmar que la paleta no cambia.
- [x] 3.3 Confirmar que los iconos de la barra de estado son oscuros; si no, fijar `style: 'dark'` en `src/app/app.ts`.
